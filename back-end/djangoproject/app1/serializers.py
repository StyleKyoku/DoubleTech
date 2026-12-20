import re

from django.db import IntegrityError, transaction
from django.db.models import F, Value
from django.db.models.functions import Replace
from rest_framework import serializers
from rest_framework.validators import UniqueValidator

from .models import UserInfo


class RegisterSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserInfo
        fields = [
            "id",
            "name",
            "surname",
            "email",
            "phone",
            "password",
            "avatarUrl"
        ]
        extra_kwargs = {
            "password": {
                "write_only": True
            }
        }

    def create(self, validated_data):
        user = UserInfo.objects.create_user(
            **validated_data
        )

        return user


class AdminUserCreateSerializer(RegisterSerializer):
    email = serializers.EmailField(
        max_length=254,
        validators=[
            UniqueValidator(
                queryset=UserInfo.objects.all(),
                lookup="iexact",
                message="A user with this email already exists.",
            ),
        ],
    )

    class Meta(RegisterSerializer.Meta):
        fields = [*RegisterSerializer.Meta.fields, "is_staff"]

    def validate_email(self, value):
        return value.lower()

    def validate_phone(self, value):
        if not re.fullmatch(r"[0-9\s()+-]{7,}", value) or not re.search(r"[0-9]", value):
            raise serializers.ValidationError("Invalid phone number.")

        # Compare legacy phone values without common formatting characters.
        separators = "()+- \t\r\n"
        phone_number = value.translate(str.maketrans("", "", separators))
        stored_number = F("phone")
        for separator in separators:
            stored_number = Replace(stored_number, Value(separator), Value(""))
        if UserInfo.objects.alias(phone_number=stored_number).filter(
            phone_number=phone_number
        ).exists():
            raise serializers.ValidationError("A user with this phone number already exists.")
        return value

    def validate_password(self, value):
        if not re.search(
            r"(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[@$!%*?&])[A-Za-z0-9@$!%*?&]{8,}",
            value,
        ):
            raise serializers.ValidationError(
                "Use at least eight characters with uppercase and lowercase letters, "
                "a number, and one of @$!%*?&."
            )
        return value

    def create(self, validated_data):
        try:
            with transaction.atomic():
                return super().create(validated_data)
        except IntegrityError:
            if UserInfo.objects.filter(email__iexact=validated_data["email"]).exists():
                raise serializers.ValidationError(
                    {"email": "A user with this email already exists."}
                )
            raise


class UserInfoSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserInfo
        fields = [
            "id",
            "name",
            "surname",
            "email",
            "phone",
            "avatarUrl",
            "is_staff",
        ]
        read_only_fields = ["is_staff"]
