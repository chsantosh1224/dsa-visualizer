import type { Structure } from '../engine/types'
import ArrayView from './ArrayView'

type Props = { structure: Structure; animSeconds: number }

export default function StructureView({ structure, animSeconds }: Props) {
  switch (structure.kind) {
    case 'array':
      return <ArrayView structure={structure} animSeconds={animSeconds} />
    case 'map':
      return null // MapView arrives with the sliding-window pattern
  }
}
