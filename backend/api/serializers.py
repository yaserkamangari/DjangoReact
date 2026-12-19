from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from .models import UserCourse,CourseFile,CourseQuiz

# ۱. سریالایزر ویرایش اطلاعات پایه کاربر
class UserUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'email']

    def validate_email(self, value):
        user = self.context['request'].user
        # جلوگیری از ثبت ایمیل تکراری متعلق به کاربر دیگر
        if User.objects.exclude(pk=user.pk).filter(email=value).exists():
            raise serializers.ValidationError("این ایمیل قبلاً توسط کاربر دیگری ثبت شده است.")
        return value

# ۲. سریالایزر تغییر رمز عبور
class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, validators=[validate_password])

    def validate_old_password(self, value):
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError("رمز عبور فعلی اشتباه است.")
        return value

class UserCourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserCourse
        fields = ['username', 'course_name']

class CourseFileSerializer(serializers.ModelSerializer):
    class Meta:
        model = CourseFile
        fields = ['file_code', 'file', 'course_name', 'title']

class CourseQuizSerializer(serializers.ModelSerializer):
    class Meta:
        model = CourseQuiz
        fields = ['quiz_code', 'course_name', 'question', 'answer1', 'answer2', 'answer3', 'answer4', 'correct_answer']