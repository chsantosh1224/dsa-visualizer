import type { Structure } from '../engine/types'
import ArrayView from './ArrayView'
import MapView from './MapView'

type Props = { structure: Structure; animSeconds: number }

export default function StructureView({ structure, animSeconds }: Props) {
  switch (structure.kind) {
    case 'array':
      return <ArrayView structure={structure} animSeconds={animSeconds} />
    case 'map':
      return <MapView structure={structure} animSeconds={animSeconds} />
  }
}
