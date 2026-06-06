from rest_framework import serializers
from .models import Invoice

class InvoiceSerializer(serializers.ModelSerializer):
    pedido_estado = serializers.CharField(source="pedido.estado", read_only=True)
    cliente = serializers.CharField(source="pedido.usuario.correo", read_only=True)
    moneda = serializers.CharField(source="pedido.moneda.codigo", read_only=True)

    class Meta:
        model = Invoice
        fields = [
            "id",
            "pedido",
            "pedido_estado",
            "cliente",
            "moneda",
            "numero",
            "monto_total",
            "impuesto",
            "estado",
            "fecha_emision",
        ]
        read_only_fields = [
            "id",
            "numero",
            "monto_total",
            "impuesto",
            "fecha_emision",
        ]

    def validate(self, data):
        pedido = data.get("pedido") or getattr(self.instance, "pedido", None)

        if pedido and pedido.estado not in ["PAGADO", "EN_PREPARACION", "DESPACHADO", "ENTREGADO"]:
            raise serializers.ValidationError("Solo se puede emitir factura para pedidos pagados")

        return data