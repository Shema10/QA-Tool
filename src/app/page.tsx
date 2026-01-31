import Link from 'next/link'

export default function Home() {
  return (
    <div className="text-center">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">
        Welcome to QA Assistant Tool
      </h1>
      <p className="text-xl text-gray-600 mb-8">
        Generate test plans, scenarios, and test cases from your requirements
      </p>
      <div className="space-x-4">
        <Link
          href="/projects"
          className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition"
        >
          View Projects
        </Link>
        <Link
          href="/projects/new"
          className="inline-block bg-white text-gray-900 border-2 border-gray-300 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 hover:border-gray-400 transition"
        >
          Create New Project
        </Link>
      </div>
    </div>
  )
}
