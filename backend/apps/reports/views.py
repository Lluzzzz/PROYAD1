from io import BytesIO, StringIO
import csv
from django.http import HttpResponse
from django.db.models import Sum, Count
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from openpyxl import Workbook
from rest_framework.views import APIView
from apps.users.permissions import IsAdmin
from apps.orders.models import Order, OrderDetail
from apps.payments.models import Payment
from apps.shipping.models import Shipping
from apps.catalog.models import Product
from apps.dashboard.models import Audit

class ReportData:
    @staticmethod
    def sales_by_country():
        return list(
            Order.objects.exclude(direccion=None)
            .values("direccion__pais")
            .annotate(total_ventas=Sum("total"), total_pedidos=Count("id"))
            .order_by("direccion__pais")
        )

    @staticmethod
    def sales_by_currency():
        return list(
            Order.objects.values("moneda__codigo")
            .annotate(total_ventas=Sum("total"), total_pedidos=Count("id"))
            .order_by("moneda__codigo")
        )

    @staticmethod
    def sales_by_product():
        return list(
            OrderDetail.objects.values("producto__sku", "producto__nombre")
            .annotate(total_vendido=Sum("cantidad"), total_ingresos=Sum("subtotal"))
            .order_by("-total_ingresos")
        )

    @staticmethod
    def orders_by_status():
        return list(
            Order.objects.values("estado")
            .annotate(total=Count("id"))
            .order_by("estado")
        )

    @staticmethod
    def payments_by_method():
        return list(
            Payment.objects.values("metodo", "estado")
            .annotate(total=Count("id"), monto_total=Sum("monto"))
            .order_by("metodo")
        )

    @staticmethod
    def shippings_by_status():
        return list(
            Shipping.objects.values("estado")
            .annotate(total=Count("id"))
            .order_by("estado")
        )

    @staticmethod
    def low_stock_products():
        return list(
            Product.objects.filter(stock__lte=5)
            .values("sku", "nombre", "stock", "stock_minimo")
            .order_by("stock")
        )

    @staticmethod
    def summary():
        return {
            "total_pedidos": Order.objects.count(),
            "ingresos_totales": Order.objects.aggregate(total=Sum("total"))["total"] or 0,
            "pedidos_entregados": Order.objects.filter(estado="ENTREGADO").count(),
            "pedidos_cancelados": Order.objects.filter(estado="CANCELADO").count(),
            "pagos_aprobados": Payment.objects.filter(estado="APROBADO").count(),
            "envios_entregados": Shipping.objects.filter(estado="ENTREGADO").count(),
            "productos_stock_bajo": Product.objects.filter(stock__lte=5).count(),
        }

class ReportMixin:
    permission_classes = [IsAdmin]

    def get_report_rows(self):
        report_type = self.request.query_params.get("type", "summary")

        if report_type == "sales_by_country":
            return "Ventas por pais", ReportData.sales_by_country()

        if report_type == "sales_by_currency":
            return "Ventas por moneda", ReportData.sales_by_currency()

        if report_type == "sales_by_product":
            return "Ventas por producto", ReportData.sales_by_product()

        if report_type == "orders_by_status":
            return "Pedidos por estado", ReportData.orders_by_status()

        if report_type == "payments_by_method":
            return "Pagos por metodo", ReportData.payments_by_method()

        if report_type == "shippings_by_status":
            return "Envios por estado", ReportData.shippings_by_status()

        if report_type == "low_stock_products":
            return "Productos con bajo stock", ReportData.low_stock_products()

        return "Resumen general", [ReportData.summary()]

class ReportPdfView(ReportMixin, APIView):
    def get(self, request):
        title, rows = self.get_report_rows()

        buffer = BytesIO()
        pdf = canvas.Canvas(buffer, pagesize=letter)
        width, height = letter

        y = height - 50

        pdf.setFont("Helvetica-Bold", 16)
        pdf.drawString(50, y, "GLOBAL COMMERCE HUB")
        y -= 28

        pdf.setFont("Helvetica-Bold", 13)
        pdf.drawString(50, y, title)
        y -= 30

        pdf.setFont("Helvetica", 9)

        if not rows:
            pdf.drawString(50, y, "No existen datos para este reporte")
        else:
            headers = list(rows[0].keys())

            pdf.setFont("Helvetica-Bold", 8)
            x = 50
            for header in headers:
                pdf.drawString(x, y, str(header)[:18])
                x += 110

            y -= 18
            pdf.setFont("Helvetica", 8)

            for row in rows:
                x = 50
                for header in headers:
                    value = row.get(header, "")
                    pdf.drawString(x, y, str(value)[:18])
                    x += 110

                y -= 16

                if y < 60:
                    pdf.showPage()
                    y = height - 50
                    pdf.setFont("Helvetica", 8)

        pdf.showPage()
        pdf.save()
        buffer.seek(0)

        Audit.objects.create(
            usuario=request.user,
            tabla="reports",
            accion="DOWNLOAD_PDF",
            descripcion=f"Descarga de reporte PDF: {title}"
        )

        response = HttpResponse(buffer, content_type="application/pdf")
        response["Content-Disposition"] = 'attachment; filename="reporte.pdf"'
        return response

class ReportExcelView(ReportMixin, APIView):
    def get(self, request):
        title, rows = self.get_report_rows()

        workbook = Workbook()
        sheet = workbook.active
        sheet.title = "Reporte"

        sheet.append([title])

        if rows:
            headers = list(rows[0].keys())
            sheet.append(headers)

            for row in rows:
                sheet.append([row.get(header, "") for header in headers])
        else:
            sheet.append(["No existen datos"])

        buffer = BytesIO()
        workbook.save(buffer)
        buffer.seek(0)

        Audit.objects.create(
            usuario=request.user,
            tabla="reports",
            accion="DOWNLOAD_EXCEL",
            descripcion=f"Descarga de reporte Excel: {title}"
        )

        response = HttpResponse(
            buffer,
            content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        )
        response["Content-Disposition"] = 'attachment; filename="reporte.xlsx"'
        return response

class ReportCsvView(ReportMixin, APIView):
    def get(self, request):
        title, rows = self.get_report_rows()

        output = StringIO()

        if rows:
            headers = list(rows[0].keys())
            writer = csv.DictWriter(output, fieldnames=headers)
            writer.writeheader()

            for row in rows:
                writer.writerow(row)
        else:
            output.write("mensaje\nNo existen datos\n")

        Audit.objects.create(
            usuario=request.user,
            tabla="reports",
            accion="DOWNLOAD_CSV",
            descripcion=f"Descarga de reporte CSV: {title}"
        )

        response = HttpResponse(output.getvalue(), content_type="text/csv")
        response["Content-Disposition"] = 'attachment; filename="reporte.csv"'
        return response