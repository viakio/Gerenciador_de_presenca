from datetime import timedelta
from django.db import transaction
from rest_framework import serializers
from .models import Aluno, Aula, Materia, BlocoAula, Semestre, Presenca
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer 
from django.contrib.auth.password_validation import validate_password

# Mapeia as chaves do modelo (DiaSemana) para o padrão .weekday() do Python (0 = Segunda ... 5 = Sábado)
DIAS_SEMANA_MAP = {
    "seg": 0,
    "ter": 1,
    "qua": 2,
    "qui": 3,
    "sex": 4,
    "sab": 5,
}

class AlunoCadastroSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        required=True,
        validators=[validate_password],
    )

    class Meta:
        model = Aluno
        fields = ["id", "email", "password"]
        read_only_fields = ["id"]

    def create(self, validated_data):
        # Usa o AlunoManager.create_user para criptografar a senha com set_password()
        return Aluno.objects.create_user(
            email=validated_data["email"],
            password=validated_data["password"],
        )

class SemestreSerializer(serializers.ModelSerializer):
    class Meta:
        model = Semestre
        fields = ["id","inicio","fim","numero"]
        read_only_fields = ["id"]

    def validate(self, attrs):
        if attrs["fim"] <= attrs["inicio"]:
            raise serializers.ValidationError("A data de fim deve ser posterior à data de início.")
        return attrs

class MateriaMenuSerializer(serializers.ModelSerializer):
    faltasRestantes = serializers.SerializerMethodField()

    class Meta: # Além de retornar os padrões da classe Materia, chama a função pra retornar também 
        model = Materia #    as faltas restantes, que vai aparecer no lado direito da tela
        fields = ["id","nome","totalAulas","limiteFaltas","faltasRestantes"]
        read_only_fields = ["id"]

    def get_faltasRestantes(self, materia):
        return materia.contar_faltas_restantes()

class AulaMenuSerializer(serializers.ModelSerializer):
    temPendencia = serializers.SerializerMethodField()

    class Meta:
        model = Aula
        fields = ["id","data","tipoAula", "temPendencia"]
        read_only_fields = ["id"]

    def get_temPendencia(self, aula):
        # Retorna true se a aula tem status 'pendente'
        return aula.presencas.filter(status='pendente').exists()

class BlocoAulaSerializer(serializers.ModelSerializer):
    class Meta:
        model = BlocoAula
        # Não incluímos 'materia' aqui porque ela ainda não existe no momento da validação
        fields = ["id", "diaSemana", "horarioInicio", "horarioFim"]
        read_only_fields = ["id"]

    def validate(self, attrs):
        if attrs["horarioFim"] <= attrs["horarioInicio"]:
            raise serializers.ValidationError(
                {"horarioFim": "O horário de término deve ser maior que o de início."}
            )
        return attrs
    
class MateriaCreateSerializer(serializers.ModelSerializer):
    # source='blocoaula_set' conecta a chave JSON 'blocos' ao relacionamento reverso padrão do Django
    blocos = BlocoAulaSerializer(many=True, source="blocoaula_set")

    class Meta:
        model = Materia
        fields = ["id", "nome", "totalAulas", "limiteFaltas", "blocos"]
        read_only_fields = ["id"]

    def validate(self, attrs):
        if attrs["totalAulas"] <= attrs["limiteFaltas"]:
            raise serializers.ValidationError(
                {"limiteFaltas": "O limite de faltas deve ser menor que o total de aulas."}
            )

        if not attrs.get("blocoaula_set"):
            raise serializers.ValidationError(
                {"blocos": "A matéria deve ter pelo menos um bloco de aula cadastrado."}
            )

        return attrs
    
    def create(self, validated_data):
        # Separa a lista de blocos antes de criar a matéria
        blocos_data = validated_data.pop("blocoaula_set")
        semestre = validated_data["semestre"]
        
        # transaction.atomic garante tudo-ou-nada: se falhar ao criar um bloco, a matéria não fica órfã
        with transaction.atomic():
            # 1. Cria a matéria
            materia = Materia.objects.create(**validated_data)

            # 2. Cria os blocos de aula da semana
            BlocoAula.objects.bulk_create([
                BlocoAula(materia=materia, **bloco)
                for bloco in blocos_data
            ])

            # 3. Prepara as aulas percorrendo do início ao fim do semestre
            # Descobre de antemão quais dias da semana têm pelo menos um bloco
            # (um set evita duplicar: 2 blocos na mesma segunda não geram 2 entradas)
            dias_com_aula = {
                DIAS_SEMANA_MAP[bloco["diaSemana"]] for bloco in blocos_data
            }

            aulas_para_criar = []
            data_atual = semestre.inicio

            while data_atual <= semestre.fim:
                # Cria apenas UMA Aula por dia, mesmo que existam vários blocos
                # cadastrados para esse dia da semana
                if data_atual.weekday() in dias_com_aula:
                    aulas_para_criar.append(
                        Aula(
                            materia=materia,
                            data=data_atual,
                            tipoAula="normal",
                        )
                    )

                data_atual += timedelta(days=1)

            # 4. Salva todas as aulas de uma vez (no Django 5+, bulk_create já retorna os IDs gerados)
            aulas_criadas = Aula.objects.bulk_create(aulas_para_criar)

            # 5. Cria um registro de presença 'pendente' para cada aula gerada
            Presenca.objects.bulk_create([
                Presenca(aula=aula, status="pendente")
                for aula in aulas_criadas
            ])

        return materia
    
class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        # Valida email e password e gera os tokens 'access' e 'refresh'
        data = super().validate(attrs)

        # self.user já contém a instância autenticada de Aluno
        data["aluno"] = {
            "id": self.user.id,
            "email": self.user.email,
            "temSemestre": hasattr(self.user, "semestre"),
        }
        return data
class AulaMenuSemanalSerializer(serializers.ModelSerializer):
    # Pegamos o nome da matéria (source='materia.nome' quer dizer que o campo materiaNome vem de aula.materia.nome)
    nomeMateria = serializers.CharField(source='materia.nome', read_only=True)

    class Meta:
        model = Aula
        fields = ["id","nomeMateria","data","tipoAula","anotacoes"]
        read_only_fields = ["id"]

# Serializer de presença vai ser usado dentro do AulaEdicaoSerializer
class PresencaSerializer(serializers.ModelSerializer):
    id = serializers.IntegerField() # Declarando explicitamente o id para não usar o read_only=True

    class Meta:
        model = Presenca
        fields = ["id", "status"]
        # id não é read_only, já que estamos editando presenças que já existem


# Para tela de edicão: Tanto pro get quanto pro put/patch
# Modifica tipoAula, anotações e as presenças
class AulaEdicaoSerializer(serializers.ModelSerializer):

    # bloco presenças usando o PresencaSerializer
    presencas = PresencaSerializer(many=True)

    class Meta:
        model = Aula
        fields = ["id", "tipoAula", "anotacoes", "presencas"]
        read_only_fields = ["id"]

    # update é chamado automaticamente quando a view faz serializer.save
    def update(self, instance, validated_data):

        # separamos a as presenças enviadas pelo JSON do resto da mensagem
        presencas = validated_data.pop('presencas')

        # Atualiza os campos um por um (utiliza instance no parâmetro para, caso o front não envie nada,
        # fica salvo a instância anterior em vez de deixar vazio)
        instance.tipoAula = validated_data.get('tipoAula', instance.tipoAula)
        instance.anotacoes = validated_data.get('anotacoes', instance.anotacoes)
        instance.save()

        # Cria uma lista com cada presença do JSON
        presencas_existentes = {p.id: p for p in instance.presencas.all()}

        # Percorre toda a lista de presenças, pegando o id, atualizando o status e salvando
        for presenca_data in presencas:
            presenca_obj = presencas_existentes.get(presenca_data['id'])
            if presenca_obj:
                presenca_obj.status = presenca_data['status']
                presenca_obj.save()

        # retorna a nova instância
        return instance
