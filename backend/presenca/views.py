from rest_framework.views import APIView
from .models import Semestre, Aula, Materia
from rest_framework.response import Response
from .serializers import AulaMenuSerializer, MateriaMenuSerializer, SemestreSerializer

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