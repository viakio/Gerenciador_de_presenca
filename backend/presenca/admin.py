from django.contrib import admin
from .models import Aluno, Semestre, Materia, BlocoAula, Aula, Presenca

admin.site.register(Aluno)
admin.site.register(Semestre)
admin.site.register(Materia)
admin.site.register(BlocoAula)
admin.site.register(Aula)
admin.site.register(Presenca)