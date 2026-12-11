from rest_framework import generics
from rest_framework.views import APIView
from .models import Semestre, Aula, Materia, BlocoAula
from rest_framework.response import Response
from .serializers import AulaMenuSerializer, MateriaMenuSerializer, SemestreSerializer, AulaMenuSemanalSerializer, AulaEdicaoSerializer

# Create your views here.

# Pro menu (tela do mês inteiro), o front precisa de:
# aulas -> cada dia de aula: tipoAula e data
# materias -> nome, totalAulas, limiteFaltas e faltasRestantes
# semestre -> inicio e fim, pra navegar entre um mês e outro
class MenuView(APIView):

    # Função para quando o usuário der um GET no menu -> "/api/menu/?mes=8"
    def get(self, request, format=None):

        # pegar o mês
        mes = int(request.query_params.get('mes'))

        # pegar o semestre do aluno
        semestre = request.user.semestre

        # pegar todas as aulas, filtrar pelo mês e pelo semestre do aluno
        aulas = Aula.objects.filter(
            data__month = mes,
            materia__semestre = semestre
        )

        # pegar todas as materias 
        materias = Materia.objects.filter(
            semestre = semestre
        )

        return Response({
            "aulas": AulaMenuSerializer(aulas, many=True).data,
            "materias": MateriaMenuSerializer(materias, many=True).data,
            "semestre": SemestreSerializer(semestre).data
        })

# Pro menu focado na semana, o front precisa de:
# aulas da semana -> data, tipoAula e agora com anotações
# materias -> apenas nome -> Como precisa apenas do nome,
# vamos colocar um nomeMateria no serializer da aula, pro Response mandar junto a aula
class MenuSemanalView(APIView):

    # função pra quando o usuario der GET no '/menu-semanal/?semana=50'
    def get(self, request, format=None):

        # pega a semana desejada no query param
        semana = int(request.query_params.get('semana'))

        # pega o semestre do aluno
        semestre = request.user.semestre

        # pega as aulas, filtrando pela semana desejada as matérias do semestre do aluno
        aulas = Aula.objects.filter(
            data__week=semana,
            materia__semestre=semestre
        )

        return Response({
            "aulas": AulaMenuSemanalSerializer(aulas, many=True).data,
        })

# O RetrieveUpdateAPIView já tem os dois métodos prontos: get e put, só tem que informar
# o queryset e o serializer_class
class AulaEdicaoView(generics.RetrieveUpdateAPIView):
    queryset = Aula.objects.all()
    serializer_class = AulaEdicaoSerializer