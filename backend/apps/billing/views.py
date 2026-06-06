from io import BytesIO
from uuid import uuid4
from django.http import HttpResponse
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Invoice
from .serializers import InvoiceSerializer
from apps.orders.models import Order
from apps.dashboard.models import Audit, Notification
from apps.users.permissions import IsAdmin

class InvoiceViewSet(viewsets.ModelViewSet):
    serializer_class = InvoiceSerializer

    def get_queryset(self):
        user = self.request.user

        base_queryset = Invoice.objects.select_related(
            "pedido",
            "pedido__usuario",
            "pedido__moneda"
        ).order_by("-id")

        if user.rol == "ADMIN":
            return base_queryset

        return base_queryset.filter(pedido__usuario=user)

    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy", "emit"]:
            return [IsAdmin()]
        return super().get_permissions()

    def perform_create(self, serializer):
        pedido = serializer.validated_data["pedido"]
        serializer.save(
            numero=f"FAC-{uuid4().hex[:10].upper()}",
            monto_total=pedido.total,
            impuesto=pedido.impuesto,
            estado="EMITIDA"
        )

    @action(detail=False, methods=["post"], url_path="emit")
    def emit(self, request):
        pedido_id = request.data.get("pedido")

        try:
            pedido = Order.objects.select_related("usuario", "moneda").get(id=pedido_id)
        except Order.DoesNotExist:
            return Response({"detail": "Pedido no encontrado"}, status=status.HTTP_404_NOT_FOUND)

        if pedido.estado not in ["PAGADO", "EN_PREPARACION", "DESPACHADO", "ENTREGADO"]:
            return Response({"detail": "Solo se puede emitir factura para pedidos pagados"}, status=status.HTTP_400_BAD_REQUEST)

        invoice, created = Invoice.objects.get_or_create(
            pedido=pedido,
            defaults={
                "numero": f"FAC-{uuid4().hex[:10].upper()}",
                "monto_total": pedido.total,
                "impuesto": pedido.impuesto,
                "estado": "EMITIDA",
            }
        )

        if not created:
            invoice.monto_total = pedido.total
            invoice.impuesto = pedido.impuesto
            invoice.estado = "EMITIDA"
            invoice.save()

        Notification.objects.create(
            usuario=pedido.usuario,
            tipo="FACTURA",
            titulo="Factura emitida",
            mensaje=f"La factura {invoice.numero} del pedido {pedido.id} fue emitida"
        )

        Audit.objects.create(
            usuario=request.user,
            tabla="billing_invoice",
            accion="EMITIR",
            descripcion=f"Factura {invoice.numero} emitida para pedido {pedido.id}"
        )

        return Response(InvoiceSerializer(invoice).data)

    @action(detail=True, methods=["get"], url_path="download")
    def download(self, request, pk=None):
        invoice = self.get_object()
        pedido = invoice.pedido

        if pedido.estado not in ["PAGADO", "EN_PREPARACION", "DESPACHADO", "ENTREGADO"]:
            return Response({"detail": "La factura no esta disponible para descarga"}, status=status.HTTP_400_BAD_REQUEST)

        buffer = BytesIO()
        pdf = canvas.Canvas(buffer, pagesize=letter)
        width, height = letter

        pdf.setFont("Helvetica-Bold", 18)
        pdf.drawString(50, height - 60, "GLOBAL COMMERCE HUB")

        pdf.setFont("Helvetica-Bold", 14)
        pdf.drawString(50, height - 90, "Factura de venta internacional")

        pdf.setFont("Helvetica", 10)
        pdf.drawString(50, height - 125, f"Numero: {invoice.numero}")
        pdf.drawString(50, height - 145, f"Pedido: {pedido.id}")
        pdf.drawString(50, height - 165, f"Cliente: {pedido.usuario.nombre}")
        pdf.drawString(50, height - 185, f"Correo: {pedido.usuario.correo}")
        pdf.drawString(50, height - 205, f"Moneda: {pedido.moneda.codigo}")
        pdf.drawString(50, height - 225, f"Estado pedido: {pedido.estado}")

        y = height - 270

        pdf.setFont("Helvetica-Bold", 10)
        pdf.drawString(50, y, "Producto")
        pdf.drawString(260, y, "Cantidad")
        pdf.drawString(340, y, "Precio")
        pdf.drawString(430, y, "Subtotal")

        y -= 20
        pdf.setFont("Helvetica", 10)

        for detail in pedido.detalles.select_related("producto"):
            pdf.drawString(50, y, detail.producto.nombre[:30])
            pdf.drawString(260, y, str(detail.cantidad))
            pdf.drawString(340, y, str(detail.precio_unitario))
            pdf.drawString(430, y, str(detail.subtotal))
            y -= 20

            if y < 120:
                pdf.showPage()
                y = height - 60
                pdf.setFont("Helvetica", 10)

        y -= 20

        pdf.setFont("Helvetica-Bold", 11)
        pdf.drawString(340, y, "Subtotal:")
        pdf.drawString(430, y, str(pedido.subtotal))

        y -= 20
        pdf.drawString(340, y, "Envio:")
        pdf.drawString(430, y, str(pedido.costo_envio))

        y -= 20
        pdf.drawString(340, y, "Impuesto:")
        pdf.drawString(430, y, str(pedido.impuesto))

        y -= 20
        pdf.drawString(340, y, "Total:")
        pdf.drawString(430, y, str(pedido.total))

        pdf.showPage()
        pdf.save()

        buffer.seek(0)

        Audit.objects.create(
            usuario=request.user,
            tabla="billing_invoice",
            accion="DOWNLOAD",
            descripcion=f"Descarga de factura {invoice.numero}"
        )

        response = HttpResponse(buffer, content_type="application/pdf")
        response["Content-Disposition"] = f'attachment; filename="{invoice.numero}.pdf"'
        return response