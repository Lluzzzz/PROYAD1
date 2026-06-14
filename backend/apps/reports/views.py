from io import BytesIO, StringIO
import csv
from django.http import HttpResponse
from django.db.models import Count, Sum, F, Max
from django.db.models.functions import TruncMonth
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from openpyxl import Workbook
from rest_framework.views import APIView
from apps.users.permissions import IsAdmin
from apps.users.models import User
from apps.orders.models import Order, OrderDetail
from apps.payments.models import Payment
from apps.shipping.models import Shipping, ShippingIncident
from apps.billing.models import Invoice
from apps.catalog.models import Product
from apps.returns.models import ReturnRequest, Refund
from apps.dashboard.models import Audit

VALID_ORDER_STATES = ["PAGADO", "EN_PREPARACION", "DESPACHADO", "ENTREGADO"]

class ReportDownloadView(APIView):
    permission_classes = [IsAdmin]

    def get_report_rows(self, report_type):
        if report_type == "summary":
            return [{
                "clientes": User.objects.filter(rol="CLIENTE").count(),
                "usuarios": User.objects.count(),
                "productos": Product.objects.count(),
                "pedidos": Order.objects.count(),
                "ventas": Order.objects.filter(estado__in=VALID_ORDER_STATES).aggregate(total=Sum("total"))["total"] or 0,
                "pagos": Payment.objects.count(),
                "envios": Shipping.objects.count(),
                "facturas": Invoice.objects.count(),
                "devoluciones": ReturnRequest.objects.count(),
                "reembolsos": Refund.objects.count(),
                "stock_bajo": Product.objects.filter(stock__lte=F("stock_minimo")).count(),
            }]

        if report_type == "loyal_customers":
            return list(User.objects.filter(rol="CLIENTE").annotate(
                cantidad_pedidos=Count("pedidos"),
                total_gastado=Sum("pedidos__total"),
                ultima_compra=Max("pedidos__fecha_creacion")
            ).values(
                "nombre",
                "correo",
                "cantidad_pedidos",
                "total_gastado",
                "ultima_compra",
                "estado"
            ).order_by("-total_gastado", "-cantidad_pedidos")[:50])

        if report_type == "best_selling_products":
            return list(OrderDetail.objects.values(
                "producto__sku",
                "producto__nombre"
            ).annotate(
                cantidad_vendida=Sum("cantidad"),
                total_vendido=Sum("subtotal")
            ).order_by("-cantidad_vendida")[:50])

        if report_type == "most_returned_products":
            return list(ReturnRequest.objects.values(
                "detalle__producto__sku",
                "detalle__producto__nombre"
            ).annotate(
                cantidad_devuelta=Sum("cantidad"),
                total_estimado=Sum("monto_estimado")
            ).order_by("-cantidad_devuelta")[:50])

        if report_type == "sales_by_month":
            return list(Order.objects.filter(
                estado__in=VALID_ORDER_STATES
            ).annotate(
                mes=TruncMonth("fecha_creacion")
            ).values("mes").annotate(
                cantidad=Count("id"),
                total=Sum("total")
            ).order_by("mes"))

        if report_type == "orders_by_status":
            return list(Order.objects.values("estado").annotate(
                cantidad=Count("id"),
                total=Sum("total")
            ).order_by("estado"))

        if report_type == "payments_by_status":
            return list(Payment.objects.values("estado").annotate(
                cantidad=Count("id"),
                total=Sum("monto")
            ).order_by("estado"))

        if report_type == "shippings_by_status":
            return list(Shipping.objects.values("estado").annotate(
                cantidad=Count("id")
            ).order_by("estado"))

        if report_type == "returns_by_status":
            return list(ReturnRequest.objects.values("estado").annotate(
                cantidad=Count("id"),
                total_estimado=Sum("monto_estimado")
            ).order_by("estado"))

        if report_type == "refunds_by_status":
            return list(Refund.objects.values("estado").annotate(
                cantidad=Count("id"),
                total=Sum("monto")
            ).order_by("estado"))

        if report_type == "shipping_incidents":
            return list(ShippingIncident.objects.values(
                "tipo",
                "resuelta"
            ).annotate(
                cantidad=Count("id")
            ).order_by("tipo"))

        if report_type == "low_stock_products":
            return list(Product.objects.filter(stock__lte=F("stock_minimo")).values(
                "sku",
                "nombre",
                "stock",
                "stock_minimo"
            ).order_by("stock"))

        return self.get_report_rows("summary")

    def normalize_value(self, value):
        if value is None:
            return ""
        return str(value)

    def export_csv(self, rows, filename):
        output = StringIO()
        writer = csv.writer(output)

        if rows:
            headers = list(rows[0].keys())
            writer.writerow(headers)

            for row in rows:
                writer.writerow([self.normalize_value(row.get(header)) for header in headers])

        response = HttpResponse(output.getvalue(), content_type="text/csv")
        response["Content-Disposition"] = f'attachment; filename="{filename}.csv"'
        return response

    def export_excel(self, rows, filename):
        workbook = Workbook()
        sheet = workbook.active
        sheet.title = "Reporte"

        if rows:
            headers = list(rows[0].keys())
            sheet.append(headers)

            for row in rows:
                sheet.append([self.normalize_value(row.get(header)) for header in headers])

            for column in sheet.columns:
                max_length = 12
                letter_name = column[0].column_letter

                for cell in column:
                    if cell.value:
                        max_length = max(max_length, len(str(cell.value)) + 2)

                sheet.column_dimensions[letter_name].width = min(max_length, 35)

        buffer = BytesIO()
        workbook.save(buffer)
        buffer.seek(0)

        response = HttpResponse(
            buffer,
            content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        )
        response["Content-Disposition"] = f'attachment; filename="{filename}.xlsx"'
        return response

    def export_pdf(self, rows, filename, title):
        buffer = BytesIO()
        pdf = canvas.Canvas(buffer, pagesize=letter)
        width, height = letter

        y = height - 50
        pdf.setFont("Helvetica-Bold", 16)
        pdf.drawString(40, y, "GLOBAL COMMERCE HUB")

        y -= 25
        pdf.setFont("Helvetica-Bold", 12)
        pdf.drawString(40, y, title)

        y -= 35

        if not rows:
            pdf.setFont("Helvetica", 10)
            pdf.drawString(40, y, "Sin datos disponibles")
        else:
            headers = list(rows[0].keys())
            visible_headers = headers[:5]

            pdf.setFont("Helvetica-Bold", 8)
            x = 40

            for header in visible_headers:
                pdf.drawString(x, y, str(header)[:18])
                x += 105

            y -= 18
            pdf.setFont("Helvetica", 8)

            for row in rows:
                if y < 60:
                    pdf.showPage()
                    y = height - 50
                    pdf.setFont("Helvetica-Bold", 8)
                    x = 40

                    for header in visible_headers:
                        pdf.drawString(x, y, str(header)[:18])
                        x += 105

                    y -= 18
                    pdf.setFont("Helvetica", 8)

                x = 40

                for header in visible_headers:
                    value = self.normalize_value(row.get(header))
                    pdf.drawString(x, y, value[:18])
                    x += 105

                y -= 16

        pdf.save()
        buffer.seek(0)

        response = HttpResponse(buffer, content_type="application/pdf")
        response["Content-Disposition"] = f'attachment; filename="{filename}.pdf"'
        return response

    def get(self, request, format_type):
        valid_formats = ["pdf", "excel", "csv"]

        if format_type not in valid_formats:
            return HttpResponse("Formato no valido", status=400)

        report_type = request.query_params.get("type", "summary")
        rows = self.get_report_rows(report_type)
        filename = f"reporte_{report_type}"

        Audit.objects.create(
            usuario=request.user,
            tabla="reports",
            accion=f"DOWNLOAD_{format_type.upper()}",
            descripcion=f"Reporte descargado: {report_type}"
        )

        if format_type == "csv":
            return self.export_csv(rows, filename)

        if format_type == "excel":
            return self.export_excel(rows, filename)

        return self.export_pdf(rows, filename, f"Reporte: {report_type}")