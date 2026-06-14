from rest_framework import serializers
from .models import ReturnRequest, Refund

class ReturnRequestSerializer(serializers.ModelSerializer):
    cliente_correo = serializers.CharField(source="cliente.correo", read_only=True)
    producto_nombre = serializers.CharField(source="detalle.producto.nombre", read_only=True)
    pedido_estado = serializers.CharField(source="pedido.estado", read_only=True)

    class Meta:
        model = ReturnRequest
        fields = [
            "id",
            "cliente",
            "cliente_correo",
            "pedido",
            "pedido_estado",
            "detalle",
            "producto_nombre",
            "cantidad",
            "motivo",
            "estado",
            "monto_estimado",
            "observacion_admin",
            "fecha_solicitud",
            "fecha_actualizacion",
        ]
        read_only_fields = [
            "id",
            "cliente",
            "estado",
            "monto_estimado",
            "observacion_admin",
            "fecha_solicitud",
            "fecha_actualizacion",
        ]

    def validate(self, data):
        request = self.context["request"]
        user = request.user
        pedido = data.get("pedido")
        detalle = data.get("detalle")
        cantidad = data.get("cantidad")

        if pedido.usuario != user and user.rol != "ADMIN":
            raise serializers.ValidationError("No puedes solicitar devolucion de este pedido")

        if pedido.estado not in ["ENTREGADO", "DESPACHADO"]:
            raise serializers.ValidationError("Solo se puede solicitar devolucion de pedidos entregados o despachados")

        if detalle.pedido_id != pedido.id:
            raise serializers.ValidationError("El producto no pertenece al pedido")

        if cantidad <= 0:
            raise serializers.ValidationError("La cantidad debe ser mayor a cero")

        if cantidad > detalle.cantidad:
            raise serializers.ValidationError("La cantidad supera lo comprado")

        return data

class RefundSerializer(serializers.ModelSerializer):
    cliente_correo = serializers.CharField(source="devolucion.cliente.correo", read_only=True)
    producto_nombre = serializers.CharField(source="devolucion.detalle.producto.nombre", read_only=True)
    pedido_id = serializers.IntegerField(source="pedido.id", read_only=True)

    class Meta:
        model = Refund
        fields = [
            "id",
            "devolucion",
            "pedido",
            "pedido_id",
            "cliente_correo",
            "producto_nombre",
            "monto",
            "metodo",
            "estado",
            "motivo",
            "fecha_creacion",
            "fecha_actualizacion",
        ]
        read_only_fields = [
            "id",
            "pedido",
            "pedido_id",
            "fecha_creacion",
            "fecha_actualizacion",
        ]