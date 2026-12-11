from rest_framework import serializers
from .models import Aluno, Aula, Materia, BlocoAula, Semestre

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