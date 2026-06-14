from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("apps.users.urls")),
    path("api/", include("apps.catalog.urls")),
    path("api/", include("apps.orders.urls")),
    path("api/", include("apps.payments.urls")),
    path("api/", include("apps.shipping.urls")),
    path("api/", include("apps.billing.urls")),
    path("api/", include("apps.dashboard.urls")),
    path("api/", include("apps.reports.urls")),
    path("api/", include("apps.returns.urls")),
    path("api/", include("apps.analytics.urls")),
]

urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)