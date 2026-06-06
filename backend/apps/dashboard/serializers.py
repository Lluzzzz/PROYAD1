from rest_framework import serializers
from .models import Audit, Notification

class AuditSerializer(serializers.ModelSerializer):
    usuario_correo = serializers.CharField(source="usuario.correo", read_only=True)

    class Meta:
        model = Audit
        fields = [
            "id",
            "usuario",
            "usuario_correo",
            "tabla",
            "accion",
            "descripcion",
            "fecha",
        ]
        read_only_fields = ["id", "fecha"]

class NotificationSerializer(serializers.ModelSerializer):
    usuario_correo = serializers.CharField(source="usuario.correo", read_only=True)

    class Meta:
        model = Notification
        fields = [
            "id",
            "usuario",
            "usuario_correo",
            "tipo",
            "titulo",
            "mensaje",
            "leido",
            "fecha_creacion",
        ]
        read_only_fields = ["id", "usuario", "fecha_creacion"]