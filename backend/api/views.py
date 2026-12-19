from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import generics, permissions, status
from .serializers import (
    CourseQuizSerializer,
    UserUpdateSerializer,
    ChangePasswordSerializer,
    UserCourseSerializer,
    CourseFileSerializer,
)



class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):  
        return self.request.user

class ChangePasswordView(generics.UpdateAPIView):
    serializer_class = ChangePasswordSerializer
    permission_classes = [permissions.IsAuthenticated]

    def update(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        # هش کردن و ذخیره رمز عبور جدید
        user = request.user
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        
        return Response({"detail": "رمز عبور با موفقیت تغییر یافت."}, status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated])
def user_courses_and_files(request):
    user_course_model = UserCourseSerializer.Meta.model
    course_file_model = CourseFileSerializer.Meta.model

    user_courses = user_course_model.objects.filter(username=request.user)
    course_names = user_courses.values_list("course_name", flat=True)
    course_files = course_file_model.objects.filter(course_name__in=course_names)

    return Response(
        {
            "courses": UserCourseSerializer(user_courses, many=True, context={"request": request}).data,
            "files": CourseFileSerializer(course_files, many=True, context={"request": request}).data,
        }
    )


@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated])
def user_quizzes(request):
    user_course_model = UserCourseSerializer.Meta.model
    course_quiz_model = CourseQuizSerializer.Meta.model

    user_courses = user_course_model.objects.filter(username=request.user)
    course_names = user_courses.values_list("course_name", flat=True)
    course_quizzes = course_quiz_model.objects.filter(course_name__in=course_names)

    return Response(
        {
            "courses": UserCourseSerializer(user_courses, many=True, context={"request": request}).data,
            "quizzes": CourseQuizSerializer(course_quizzes, many=True, context={"request": request}).data,
        }
    )