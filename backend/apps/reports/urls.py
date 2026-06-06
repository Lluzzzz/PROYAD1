from django.urls import path
from .views import ReportPdfView, ReportExcelView, ReportCsvView

urlpatterns = [
    path("reports/pdf/", ReportPdfView.as_view(), name="reports_pdf"),
    path("reports/excel/", ReportExcelView.as_view(), name="reports_excel"),
    path("reports/csv/", ReportCsvView.as_view(), name="reports_csv"),
]