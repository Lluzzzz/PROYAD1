from rest_framework import serializers
from .models import Audit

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