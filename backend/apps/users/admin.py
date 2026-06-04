from django.contrib import admin
from .models import User

@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ["id", "nombre", "correo", "telefono", "rol", "estado"]
    list_filter = ["rol", "estado"]
    search_fields = ["nombre", "correo", "telefono"]