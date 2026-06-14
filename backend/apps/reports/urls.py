from django.urls import path
from .views import ReportDownloadView

urlpatterns = [
    path("reports/<str:format_type>/", ReportDownloadView.as_view()),
]