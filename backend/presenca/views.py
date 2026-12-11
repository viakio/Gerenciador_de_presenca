from django.core.exceptions import ObjectDoesNotExist
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from .models import Semestre, Aula, Materia
from .serializers import AlunoCadastroSerializer, AulaMenuSerializer, MateriaMenuSerializer, MateriaCreateSerializer, SemestreSerializer, CustomTokenObtainPairSerializer

# Create your views here.

# Pro menu (tela do mês inteiro), o front precisa de:
# aulas -> cada dia de aula: tipoAula e data
# materias -> nome, totalAulas, limiteFaltas e faltasRestantes
# semestre -> inicio e fim, pra navegar entre um mês e outro
class CadastroView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, format=None):
        serializer = AlunoCadastroSerializer(data=request.data)

        if serializer.is_valid():
            aluno = serializer.save()

            # Gera os tokens JWT para o aluno já sair autenticado após o cadastro
            refresh = RefreshToken.for_user(aluno)

            return Response(
                {
                    "refresh": str(refresh),
                    "access": str(refresh.access_token),
                    "aluno": {
                        "id": aluno.id,
                        "email": aluno.email,
                        "temSemestre": False,
                    },
                },
                status=status.HTTP_201_CREATED,
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class LoginView(TokenObtainPairView):
    permission_classes = [AllowAny]
    serializer_class = CustomTokenObtainPairSerializer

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
    
class MateriaCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, format=None):
        try:
            semestre = request.user.semestre
        except ObjectDoesNotExist:
            return Response(
                {"erro": "Cadastre um semestre antes de adicionar matérias."},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = MateriaCreateSerializer(data=request.data)
        if serializer.is_valid():
            # O argumento passado em .save() é injetado automaticamente no validated_data do .create()
            serializer.save(semestre=semestre)
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)