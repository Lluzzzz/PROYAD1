from django.contrib import admin
from .models import Audit, Notification

@admin.register(Audit)
class AuditAdmin(admin.ModelAdmin):
    list_display = ["id", "usuario", "tabla", "accion", "fecha"]
    search_fields = ["tabla", "accion", "descripcion", "usuario__correo"]
    list_filter = ["tabla", "accion"]

@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ["id", "usuario", "tipo", "titulo", "leido", "fecha_creacion"]
    search_fields = ["usuario__correo", "titulo", "mensaje"]
    list_filter = ["tipo", "leido"]