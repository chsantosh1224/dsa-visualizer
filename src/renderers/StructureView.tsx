import type { Structure } from '../engine/types'
import ArrayView from './ArrayView'
import GridView from './GridView'
import CallStackView from './CallStackView'
import CallTreeView from './CallTreeView'
import LinkedListView from './LinkedListView'
import ListView from './ListView'
import MapView from './MapView'
import TreeView from './TreeView'

type Props = { structure: Structure; animSeconds: number }

export default function StructureView({ structure, animSeconds }: Props) {
  switch (structure.kind) {
    case 'array':
      return <ArrayView structure={structure} animSeconds={animSeconds} />
    case 'map':
      return <MapView structure={structure} animSeconds={animSeconds} />
    case 'list':
      return <ListView structure={structure} animSeconds={animSeconds} />
    case 'grid':
      return <GridView structure={structure} animSeconds={animSeconds} />
    case 'tree':
      return <TreeView structure={structure} animSeconds={animSeconds} />
    case 'callStack':
      return <CallStackView structure={structure} animSeconds={animSeconds} />
    case 'callTree':
      return <CallTreeView structure={structure} animSeconds={animSeconds} />
    case 'linkedList':
      return <LinkedListView structure={structure} animSeconds={animSeconds} />
  }
}
