from django.contrib import admin
from .models import Course, CourseFile, UserCourse, CourseQuiz
from django.contrib.auth.models import User

@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    pass

@admin.register(CourseFile)
class CourseFileAdmin(admin.ModelAdmin):
    list_display = ("course_name","title", "file" ,"file_code")
    search_fields = ("title", "course_name")

@admin.register(UserCourse)
class UserCourseAdmin(admin.ModelAdmin):
    list_display = ("username", "course_name")
    search_fields = ("username", "course_name")

@admin.register(CourseQuiz)
class CourseQuizAdmin(admin.ModelAdmin):
    list_display = ("course_name", "question", "correct_answer")
    search_fields = ("course_name", "question")