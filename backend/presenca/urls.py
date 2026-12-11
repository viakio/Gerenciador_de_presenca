from django.contrib import admin
from django.urls import path, include
from .views import MenuView, MenuSemanalView, AulaEdicaoView

urlpatterns = [
    path('menu/', MenuView.as_view(), name='menu'),
    path('menu-semanal/', MenuSemanalView.as_view(), name='menu-semanal'),
    path('aulas/<int:pk>/', AulaEdicaoView.as_view(), name='aula-editar')
]
