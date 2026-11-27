import Link from "next/link";
import Image from "next/image";

export default function CourseTabs({ mocks }: { mocks: any[] }) {
  if (mocks.length === 0) {
    return <p className="p-12 text-center text-gray-500 border-2 border-dashed border-gray-200 rounded-2xl">No full mock tests yet.</p>;
  }

  return (
    <ul className="grid gap-4">
      {mocks.map((mock) => (
        <li key={mock.id} className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl border-2 border-gray-100 bg-white">
          <div className="flex gap-5 items-start">
            <Image src="/nta.jpeg" className="w-12 h-12 rounded-full" alt="NTA" width={48} height={48} />
            <div>
              <h3 className="text-xl font-black text-gray-900 mb-1">{mock.title}</h3>
              <p className="text-sm font-bold text-gray-500">
                {mock.duration_minutes} minutes, {mock.mock_test_questions?.[0]?.count || 0} questions
              </p>
            </div>
          </div>
          <Link href={`/mocktest/exam/${mock.id}`} className="px-6 py-3 font-bold rounded-xl text-center bg-black text-white">
            Start Test
          </Link>
        </li>
      ))}
    </ul>
  );
}
