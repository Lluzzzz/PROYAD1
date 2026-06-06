from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import User

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False, allow_blank=True)
    pais_nombre = serializers.CharField(source="pais.nombre", read_only=True)
    idioma_codigo = serializers.CharField(source="idioma_preferido.codigo", read_only=True)
    moneda_codigo = serializers.CharField(source="moneda_preferida.codigo", read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "nombre",
            "correo",
            "telefono",
            "direccion",
            "pais",
            "pais_nombre",
            "idioma_preferido",
            "idioma_codigo",
            "moneda_preferida",
            "moneda_codigo",
            "password",
            "rol",
            "estado",
            "fecha_creacion",
        ]
        read_only_fields = ["id", "fecha_creacion"]

    def validate_correo(self, value):
        value = value.strip().lower()
        queryset = User.objects.filter(correo=value)
        if self.instance:
            queryset = queryset.exclude(id=self.instance.id)
        if queryset.exists():
            raise serializers.ValidationError("El correo ya esta registrado")
        return value

    def validate_password(self, value):
        if value and len(value) < 6:
            raise serializers.ValidationError("La contrasena debe tener al menos 6 caracteres")
        return value

    def create(self, validated_data):
        password = validated_data.pop("password")
        return User.objects.create_user(password=password, **validated_data)

    def update(self, instance, validated_data):
        password = validated_data.pop("password", None)

        for key, value in validated_data.items():
            setattr(instance, key, value)

        if password:
            instance.set_password(password)

        instance.save()
        return instance

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "nombre",
            "correo",
            "telefono",
            "direccion",
            "pais",
            "idioma_preferido",
            "moneda_preferida",
            "password",
            "rol",
        ]

    def validate_correo(self, value):
        value = value.strip().lower()
        if User.objects.filter(correo=value).exists():
            raise serializers.ValidationError("El correo ya esta registrado")
        return value

    def validate_password(self, value):
        if len(value) < 6:
            raise serializers.ValidationError("La contrasena debe tener al menos 6 caracteres")
        return value

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    username_field = "correo"

    def validate(self, attrs):
        data = super().validate(attrs)

        if not self.user.estado:
            raise serializers.ValidationError("El usuario esta inactivo")

        data["user"] = {
            "id": self.user.id,
            "nombre": self.user.nombre,
            "correo": self.user.correo,
            "rol": self.user.rol,
            "estado": self.user.estado,
            "pais": self.user.pais_id,
            "idioma_preferido": self.user.idioma_preferido_id,
            "moneda_preferida": self.user.moneda_preferida_id,
        }

        return data