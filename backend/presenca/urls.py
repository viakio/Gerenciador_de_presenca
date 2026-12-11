from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenRefreshView
from .views import MenuView, MateriaCreateView, LoginView, CadastroView

urlpatterns = [
    path('cadastro/', CadastroView.as_view(), name='cadastro'),
    path('login/', LoginView.as_view(), name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('menu/', MenuView.as_view(), name='menu'),
    path('materias/', MateriaCreateView.as_view(), name='criar-materia'),
]
