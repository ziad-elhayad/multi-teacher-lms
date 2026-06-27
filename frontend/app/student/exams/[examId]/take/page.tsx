import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import ExamTaker from '@/components/exams/ExamTaker';
import api from '@/src/api/axios';

async function fetchExamData(examId: string, token: string) {
  try {
    const res: any = await api.get(`/exams/${examId}`, {
      headers: { Cookie: `jwt=${token}` },
    });
    return res.data ?? null;
  } catch (error: any) {
    const status = error?.response?.status;
    if (status === 403 || status === 404) redirect('/student/exams');
    return null;
  }
}

export default async function StudentExamTakePage({
  params,
}: {
  params: { examId: string };
}) {
  const token = cookies().get('jwt')?.value;
  if (!token) redirect('/login');

  const data = await fetchExamData(params.examId, token);

  if (!data?.exam) {
    return (
      <div className="flex items-center justify-center h-full py-20">
        <div className="text-center">
          <p className="text-2xl font-black text-slate-400 mb-2">Exam Not Available</p>
          <p className="text-slate-500 text-sm">This exam could not be loaded or you are not authorized.</p>
        </div>
      </div>
    );
  }

  const { exam, existingSession, completedResult } = data;

  // If student already completed this exam (no more attempts), redirect to intro
  if (completedResult && !existingSession) {
    // Redirect to intro page showing "already completed"
    redirect(`/student/exams/${params.examId}`);
  }

  // If there's NO in-progress session and NOT a re-entry, redirect back to intro to start
  if (!existingSession) {
    redirect(`/student/exams/${params.examId}`);
  }

  return (
    <div className="animate-fade-in-up">
      <ExamTaker courseId={exam.course || ''} exam={exam} />
    </div>
  );
}
