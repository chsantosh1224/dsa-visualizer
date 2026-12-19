import { Link } from 'react-router'

export default function Home() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Learn DSA patterns by watching them run</h1>
      <Link to="/pattern/two-pointers" className="mt-4 inline-block text-blue-600 underline">
        Two Pointers
      </Link>
    </div>
  )
}
