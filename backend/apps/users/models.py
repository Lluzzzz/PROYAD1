from django.db import models
from django.contrib.auth.models import AbstractUser, BaseUserManager

class UserManager(BaseUserManager):
    def create_user(self, correo, password=None, **extra_fields):
        if not correo:
            raise ValueError("El correo es obligatorio")
        correo = self.normalize_email(correo)
        user = self.model(correo=correo, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, correo, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("rol", "ADMIN")
        extra_fields.setdefault("estado", True)
        extra_fields.setdefault("is_active", True)
        return self.create_user(correo, password, **extra_fields)

class User(AbstractUser):
    username = None

    ROL_CHOICES = (
        ("ADMIN", "ADMIN"),
        ("CLIENTE", "CLIENTE"),
        ("LOGISTICA", "LOGISTICA"),
        ("ALMACEN", "ALMACEN"),
    )

    nombre = models.CharField(max_length=120)
    correo = models.EmailField(unique=True)
    telefono = models.CharField(max_length=30, blank=True, null=True)
    direccion = models.CharField(max_length=255, blank=True, null=True)
    pais = models.ForeignKey("catalog.Country", on_delete=models.SET_NULL, null=True, blank=True)
    idioma_preferido = models.ForeignKey("catalog.Language", on_delete=models.SET_NULL, null=True, blank=True)
    moneda_preferida = models.ForeignKey("catalog.Currency", on_delete=models.SET_NULL, null=True, blank=True)
    rol = models.CharField(max_length=20, choices=ROL_CHOICES, default="CLIENTE")
    estado = models.BooleanField(default=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)

    USERNAME_FIELD = "correo"
    REQUIRED_FIELDS = ["nombre"]

    objects = UserManager()

    def save(self, *args, **kwargs):
        self.is_active = self.estado
        super().save(*args, **kwargs)

    def __str__(self):
        return self.correo