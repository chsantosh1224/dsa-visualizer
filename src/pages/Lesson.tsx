import { useParams } from 'react-router'

export default function Lesson() {
  const { id } = useParams()
  return <h1 className="text-2xl font-bold">Lesson: {id}</h1>
}
