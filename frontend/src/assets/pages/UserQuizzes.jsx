import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const getQuestions = (quiz) => {
  if (!quiz) return [];

  if (Array.isArray(quiz)) return quiz;

  const quizData = quiz.quiz || quiz;
  const nestedQuestions =
    quizData.questions || quizData.question_list || quizData.items;

  if (Array.isArray(nestedQuestions)) return nestedQuestions;

  if (quizData.question || quizData.question_text || quizData.options) {
    return [quizData];
  }

  return [];
};

const getQuestionText = (question) =>
  question.question_text || question.question || question.text || question.title || 'سوال';

const getOptions = (question) => {
  if (Array.isArray(question.options)) return question.options;
  if (Array.isArray(question.choices)) return question.choices;

  const answerOptions = ['answer1', 'answer2', 'answer3', 'answer4']
    .filter((answerKey) => question[answerKey] !== undefined)
    .map((answerKey, index) => ({
      key: String(index + 1),
      value: question[answerKey],
    }));

  if (answerOptions.length > 0) return answerOptions;

  if (question.options && typeof question.options === 'object') {
    return Object.entries(question.options).map(([key, value]) => ({
      key,
      value,
    }));
  }

  return [];
};

const getOptionKey = (option, index) =>
  option?.id ?? option?.key ?? option?.value ?? index;

const getOptionText = (option) =>
  option?.text ?? option?.label ?? option?.title ?? option?.value ?? option;

const getCorrectAnswer = (question) =>
  question.correct_answer ??
  question.correct_option ??
  question.correct_choice ??
  question.answer ??
  question.correct;

const isCorrectOption = (question, option, index) => {
  const correctAnswer = getCorrectAnswer(question);

  if (option?.is_correct === true || option?.correct === true) return true;

  if (correctAnswer === undefined || correctAnswer === null) return false;

  const correctValue = correctAnswer?.id ?? correctAnswer?.value ?? correctAnswer;
  const optionValue = getOptionKey(option, index);
  const optionText = getOptionText(option);

  return [correctValue, correctAnswer?.text, correctAnswer?.label].some(
    (value) =>
      value !== undefined &&
      (String(value) === String(optionValue) || String(value) === String(optionText))
  );
};

const UserQuizzes = () => {
  const [token] = useState(() => localStorage.getItem('access_token'));
  const [courses, setCourses] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [selectedCourseName, setSelectedCourseName] = useState('');
  const [quizDetails, setQuizDetails] = useState({});
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [loading, setLoading] = useState(Boolean(token));
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState('');
  const [detailError, setDetailError] = useState('');

  useEffect(() => {
    if (!token) return;

    let isMounted = true;

    axios.get('http://127.0.0.1:8000/api/quizzes/', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(({ data }) => {
        if (!isMounted) return;
        setCourses(data.courses || []);
        setQuizzes(data.quizzes || []);
      })
      .catch((requestError) => {
        if (!isMounted) return;
        setError(
          requestError.response?.status === 401
            ? 'نشست شما منقضی شده است. دوباره وارد شوید.'
            : 'دریافت دوره‌ها و آزمون‌ها با خطا روبه‌رو شد.'
        );
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [token]);

  useEffect(() => {
    if (!selectedCourseName) return;

    let isMounted = true;
    const courseQuizzes = quizzes.filter(
      (quiz) => quiz.course_name === selectedCourseName
    );
    const missingQuizzes = courseQuizzes.filter(
      (quiz) =>
        quiz.quiz_code &&
        !quizDetails[quiz.quiz_code] &&
        getQuestions(quiz).length === 0
    );

    if (missingQuizzes.length === 0) return;

    Promise.resolve().then(() => {
      if (!isMounted) return;
      setDetailLoading(true);
      setDetailError('');
    });

    Promise.allSettled(
      missingQuizzes.map((quiz) =>
        axios.get(
          `http://127.0.0.1:8000/api/quizzes/${encodeURIComponent(quiz.quiz_code)}/`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
      )
    ).then((results) => {
      if (!isMounted) return;

      const details = {};
      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          details[missingQuizzes[index].quiz_code] = result.value.data;
        }
      });

      setQuizDetails((currentDetails) => ({ ...currentDetails, ...details }));

      if (Object.keys(details).length === 0) {
        setDetailError('دریافت سوال‌های این دوره با خطا روبه‌رو شد.');
      }
    }).finally(() => {
      if (isMounted) setDetailLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, [selectedCourseName, quizzes, quizDetails, token]);

  const pageError = token
    ? error
    : 'برای مشاهده دوره‌ها ابتدا وارد حساب کاربری خود شوید.';

  const selectedCourseQuizzes = quizzes.filter(
    (quiz) => quiz.course_name === selectedCourseName
  );

  const questionEntries = selectedCourseQuizzes.flatMap((quiz, quizIndex) => {
    const detail = quiz.quiz_code ? quizDetails[quiz.quiz_code] : null;
    const questions = getQuestions(detail || quiz);

    return questions.map((question, questionIndex) => ({
      question,
      key: `${quiz.quiz_code || quiz.title || quizIndex}-${question.id || question.question_code || questionIndex}`,
    }));
  });

  const selectCourse = (courseName) => {
    setSelectedCourseName(courseName);
    setSelectedAnswers({});
    setDetailError('');
  };

  const selectAnswer = (questionKey, optionKey) => {
    setSelectedAnswers((currentAnswers) => ({
      ...currentAnswers,
      [questionKey]: optionKey,
    }));
  };

  return (
    <section className="section bg-light" style={{ direction: 'rtl' }}>
      <div className="container">
        <h1 className="text-center mb-5">دوره‌ها و آزمون‌های آموزشی من</h1>

        {loading && <p role="status" className="text-center">در حال دریافت اطلاعات...</p>}

        {pageError && (
          <div role="alert" className="text-center">
            <p>{pageError}</p>
            <Link to="/login">ورود به حساب کاربری</Link>
          </div>
        )}

        {!loading && !pageError && courses.length === 0 && (
          <p className="text-center">هنوز در هیچ دوره‌ای ثبت‌نام نکرده‌اید.</p>
        )}

        {!loading && !pageError && courses.length > 0 && (
          <>
            <div className="row mb-4">
              {courses.map((course) => (
                <div className="col-md-4 mb-3" key={course.course_name}>
                  <button
                    type="button"
                    className={`btn w-100 ${selectedCourseName === course.course_name ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => selectCourse(course.course_name)}
                  >
                    {course.course_name}
                  </button>
                </div>
              ))}
            </div>

            {!selectedCourseName && (
              <p className="text-center">برای مشاهده آزمون‌ها یک دوره را انتخاب کنید.</p>
            )}

            {selectedCourseName && (
              <article className="p-4 bg-white border rounded">
                <h2 className="h4 mb-4">سوالات {selectedCourseName}</h2>

                {detailLoading && <p role="status">در حال دریافت سوال‌ها...</p>}
                {detailError && <p role="alert" className="text-danger">{detailError}</p>}

                {!detailLoading && !detailError && questionEntries.length === 0 && (
                  <p>برای این دوره هنوز سوالی ثبت نشده است.</p>
                )}

                {!detailLoading && questionEntries.length > 0 && (
                  <div>
                    {questionEntries.map(({ question, key }, questionIndex) => {
                      const options = getOptions(question);
                      const selectedOption = selectedAnswers[key];
                      const hasAnswer = selectedOption !== undefined;

                      return (
                        <section key={key} className="mb-4 p-3 border rounded">
                          <h3 className="h5">
                            {questionIndex + 1}. {getQuestionText(question)}
                          </h3>

                          <div className="d-grid gap-2">
                            {options.map((option, optionIndex) => {
                              const optionKey = getOptionKey(option, optionIndex);
                              const isSelected = String(selectedOption) === String(optionKey);
                              const isCorrect = isCorrectOption(question, option, optionIndex);
                              let optionStyle = {};

                              if (hasAnswer && isCorrect) {
                                optionStyle = {
                                  backgroundColor: '#d4edda',
                                  borderColor: '#28a745',
                                  color: '#155724',
                                };
                              } else if (hasAnswer && isSelected && !isCorrect) {
                                optionStyle = {
                                  backgroundColor: '#f8d7da',
                                  borderColor: '#dc3545',
                                  color: '#721c24',
                                };
                              }

                              return (
                                <button
                                  type="button"
                                  key={String(optionKey)}
                                  className="btn btn-outline-secondary text-start"
                                  style={optionStyle}
                                  disabled={hasAnswer}
                                  aria-pressed={isSelected}
                                  onClick={() => selectAnswer(key, optionKey)}
                                >
                                  {getOptionText(option)}
                                </button>
                              );
                            })}
                          </div>
                        </section>
                      );
                    })}
                  </div>
                )}
              </article>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default UserQuizzes;
