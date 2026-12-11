from django.db import models
from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.conf import settings

DiaSemana = [
    ('seg','Segunda-Feira'),
    ('ter','Terça-Feira'),
    ('qua','Quarta-Feira'),
    ('qui','Quinta-Feira'),
    ('sex','Sexta-Feira'),
    ('sab','Sábado'),
]

TipoAula = [
    ('normal','Normal'),
    ('prova','Prova'),
    ('apresentacao','Apresentação'),
    ('feriado','Feriado'),
]

StatusPresenca = [
    ('pendente','Pendente'),
    ('presente','Presente'),
    ('faltou','Faltou'),
]

# Create your models here.

class AlunoManager(BaseUserManager):

    def create_user(self, email, password=None, **extra_fields):

        if not email:
            raise ValueError('O endereço de email é obrigatório.')

        email=self.normalize_email(email)
        extra_fields.setdefault('is_staff',False)
        extra_fields.setdefault('is_superuser',False)

        aluno=self.model(email=email, **extra_fields)
        aluno.set_password(password) # Gera o hash da senha
        aluno.save(using=self._db)

        return aluno

    def create_superuser(self, email, password=None, **extra_fields):

        # Colocamos as informações de staff, superusuario e is_active como True
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)

        # Validamos
        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superusuário precisa ter is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superusuário precisa ter is_superuser=True.")

        # Depois, usamos a propria função create_user, passando os extra_fields que setamos, para criar
        # um superusuário
        return self.create_user(email, password, **extra_fields)


# Aqui, AbastractUser já se encarrega da senha, hashing e permissões
class Aluno(AbstractUser):
    username = None # Não teremos username, e sim usaremos o email/senha para logar
    email = models.EmailField(unique=True, max_length=150)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS=[] # Nenhum campo a mais exigido, além de email e senha

    objects = AlunoManager()

    def __str__(self):
        return self.email


class Semestre(models.Model):
    inicio = models.DateField()
    fim = models.DateField()
    numero = models.SmallIntegerField()

    aluno = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)

    # Criação de constraints para o banco -> condition=models.Q recebe a comparação usando os
    # sufixos __gt=greater than, __gte grater than or equal, __lt less than, __lte less than or equal
    # e o models.F é o nome do atributo comparado
    class Meta:
        constraints = [
            models.CheckConstraint( # Aqui, falo pro fim ser maior (depois) do inicio
                condition=models.Q(fim__gt=models.F('inicio')),
                name='semestre_fim_maior_inicio'
            )
        ]

    def __str__(self):
        return f"Semestre {self.numero} ({self.inicio} a {self.fim})"

class Materia(models.Model):
    nome = models.CharField(null=False, blank=False, max_length=60)
    totalAulas = models.SmallIntegerField()
    limiteFaltas = models.SmallIntegerField() 

    semestre = models.ForeignKey(Semestre, on_delete=models.CASCADE)

    # Constraint -> totalAulas > limiteFaltas
    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=models.Q(totalAulas__gt=models.F('limiteFaltas')),
                name='materia_totalAulas_maior_limiteFaltas'
            )
        ]

    # Função pra retornar as faltas restantes
    def contar_faltas_restantes(self):
        faltasConfirmadas = Presenca.objects.filter(
            aula__materia=self,
            status='faltou'
        ).count()

        totalFaltasDisponiveis = 0.25 * self.totalAulas

        faltasRestantes = totalFaltasDisponiveis - faltasConfirmadas
        return faltasRestantes

    def __str__(self):
        return self.nome

class BlocoAula(models.Model):
    horarioInicio = models.TimeField()
    horarioFim = models.TimeField()
    diaSemana = models.CharField(max_length=30, choices=DiaSemana)

    materia = models.ForeignKey(Materia, on_delete=models.CASCADE)

    # Aqui, uma constraint para horarioFim ser maior que horarioInicio
    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=models.Q(horarioFim__gt=models.F('horarioInicio')),
                name='blocoaula_fim_maior_inicio'
            )
        ]

    def __str__(self):
        return f"{self.materia.nome} - {self.get_diaSemana_display()} ({self.horarioInicio} às {self.horarioFim})"


class Aula(models.Model):
    data = models.DateField()
    tipoAula = models.CharField(choices=TipoAula, max_length=30)
    anotacoes = models.CharField(null=True, blank=True, max_length=600)

    materia = models.ForeignKey(Materia, on_delete=models.CASCADE)

    def __str__(self):
        return f"{self.materia.nome} - {self.data} ({self.get_tipoAula_display()})"


class Presenca(models.Model):
    status = models.CharField(choices=StatusPresenca, max_length=20, default='pendente')

    aula = models.ForeignKey(Aula, on_delete=models.CASCADE, related_name='presencas')

    def __str__(self):
        return f"{self.aula} - {self.status}"