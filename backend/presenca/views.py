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
    
class CadastroSemestreView(generics.CreateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = SemestreSerializer

    def perform_create(self, serializer):
        serializer.save(aluno=self.request.user)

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
    
class MateriaListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = MateriaCreateSerializer

    def get_queryset(self):
        return Materia.objects.filter(
            semestre=self.request.user.semestre
        ).prefetch_related("blocoaula_set")

    def create(self, request, *args, **kwargs):
        try:
            semestre = request.user.semestre
        except ObjectDoesNotExist:
            return Response(
                {"erro": "Cadastre um semestre antes de adicionar matérias."},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(semestre=semestre)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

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
