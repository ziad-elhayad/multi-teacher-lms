import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import ExamIntro from '@/components/exams/ExamIntro';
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

export default async function StudentExamPreviewPage({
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
          <p className="text-2xl font-black text-slate-400 mb-2">Exam Not Found</p>
          <p className="text-slate-500 text-sm">This exam does not exist or is not available for your level.</p>
        </div>
      </div>
    );
  }

  const { exam, existingSession, completedResult, attemptCount } = data;

  // If there's an in-progress session, redirect directly to taking the exam
  if (existingSession) {
    redirect(`/student/exams/${params.examId}/take`);
  }

  return (
    <div className="animate-fade-in-up">
      <ExamIntro
        exam={exam}
        completedResult={completedResult ?? null}
        attemptCount={attemptCount ?? 0}
      />
    </div>
  );
}
