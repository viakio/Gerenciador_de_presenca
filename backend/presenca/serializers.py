from rest_framework import serializers
from .models import Aluno, Aula, Materia, BlocoAula, Semestre, Presenca

class SemestreSerializer(serializers.ModelSerializer):
    class Meta:
        model = Semestre
        fields = ["id","inicio","fim","numero"]
        read_only_fields = ["id"]

class MateriaMenuSerializer(serializers.ModelSerializer):
    faltasRestantes = serializers.SerializerMethodField()

    class Meta: # Além de retornar os padrões da classe Materia, chama a função pra retornar também 
        model = Materia #    as faltas restantes, que vai aparecer no lado direito da tela
        fields = ["id","nome","totalAulas","limiteFaltas","faltasRestantes"]
        read_only_fields = ["id"]

    def get_faltasRestantes(self, materia):
        return materia.contar_faltas_restantes()

class AulaMenuSerializer(serializers.ModelSerializer):
    class Meta:
        model = Aula
        fields = ["id","data","tipoAula"]
        read_only_fields = ["id"]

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
