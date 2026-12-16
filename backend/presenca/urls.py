from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenRefreshView
from .views import MenuView, MenuSemanalView, AulaEdicaoView, CadastroSemestreView, CadastroView, LoginView, MateriaListCreateView

urlpatterns = [
    path('cadastro/', CadastroView.as_view(), name='cadastro'),
    path('login/', LoginView.as_view(), name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('semestre/', CadastroSemestreView.as_view(), name='criar-semestre'),
    path('menu/', MenuView.as_view(), name='menu'),
    path('materias/', MateriaListCreateView.as_view(), name='materias'),
    path('menu-semanal/', MenuSemanalView.as_view(), name='menu-semanal'),
    path('aulas/<int:pk>/', AulaEdicaoView.as_view(), name='aula-editar')
]