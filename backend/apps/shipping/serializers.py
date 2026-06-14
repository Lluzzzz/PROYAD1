from rest_framework import serializers
from .models import Shipping, ShippingStatusHistory, ShippingIncident

class ShippingStatusHistorySerializer(serializers.ModelSerializer):
    usuario_correo = serializers.CharField(source="usuario.correo", read_only=True)

    class Meta:
        model = ShippingStatusHistory
        fields = [
            "id",
            "envio",
            "estado_anterior",
            "estado_nuevo",
            "ubicacion",
            "observacion",
            "usuario",
            "usuario_correo",
            "fecha",
        ]
        read_only_fields = ["id", "usuario", "fecha"]

class ShippingIncidentSerializer(serializers.ModelSerializer):
    usuario_correo = serializers.CharField(source="usuario.correo", read_only=True)
    tracking = serializers.CharField(source="envio.tracking", read_only=True)

    class Meta:
        model = ShippingIncident
        fields = [
            "id",
            "envio",
            "tracking",
            "tipo",
            "descripcion",
            "resuelta",
            "usuario",
            "usuario_correo",
            "fecha_creacion",
            "fecha_resolucion",
        ]
        read_only_fields = ["id", "usuario", "fecha_creacion", "fecha_resolucion"]

class ShippingSerializer(serializers.ModelSerializer):
    cliente = serializers.CharField(source="pedido.usuario.correo", read_only=True)
    pedido_estado = serializers.CharField(source="pedido.estado", read_only=True)
    historial = ShippingStatusHistorySerializer(many=True, read_only=True)
    incidencias = ShippingIncidentSerializer(many=True, read_only=True)

    class Meta:
        model = Shipping
        fields = [
            "id",
            "pedido",
            "cliente",
            "pedido_estado",
            "operador",
            "tracking",
            "pais_destino",
            "costo",
            "estado",
            "ubicacion_actual",
            "fecha_estimada_entrega",
            "observacion",
            "fecha_creacion",
            "fecha_actualizacion",
            "historial",
            "incidencias",
        ]
        read_only_fields = [
            "id",
            "tracking",
            "fecha_creacion",
            "fecha_actualizacion",
            "historial",
            "incidencias",
        ]

    def validate(self, data):
        pedido = data.get("pedido") or getattr(self.instance, "pedido", None)

        if pedido and pedido.estado not in ["PAGADO", "EN_PREPARACION", "DESPACHADO", "ENTREGADO"]:
            raise serializers.ValidationError("Solo se puede crear envio para pedidos pagados o preparados")

        return data