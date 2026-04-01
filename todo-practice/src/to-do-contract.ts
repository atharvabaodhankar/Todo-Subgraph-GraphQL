import { BigInt } from "@graphprotocol/graph-ts"
import {
  TodoCreated,
  TodoCompleted,
  TodoDeleted
} from "../generated/TodoContract/TodoContract"
import { Todo, UserStats } from "../generated/schema"

function getOrCreateUserStats(address: string): UserStats {
  let stats = UserStats.load(address)

  if (!stats) {
    stats = new UserStats(address)
    stats.totalCreated = BigInt.fromI32(0)
    stats.totalCompleted = BigInt.fromI32(0)
    stats.totalDeleted = BigInt.fromI32(0)
  }

  return stats
}

export function handleTodoCreated(event: TodoCreated): void {
  let todo = new Todo(event.params.id.toString())

  todo.owner = event.params.owner
  todo.text = event.params.text
  todo.completed = false
  todo.deleted = false
  todo.createdAt = event.params.createdAt
  todo.completedAt = null

  todo.save()

  let stats = getOrCreateUserStats(event.params.owner.toHex())
  stats.totalCreated = stats.totalCreated.plus(BigInt.fromI32(1))
  stats.save()
}

export function handleTodoCompleted(event: TodoCompleted): void {
  let todo = Todo.load(event.params.id.toString())

  if (todo) {
    todo.completed = true
    todo.completedAt = event.block.timestamp
    todo.save()
  }

  let stats = getOrCreateUserStats(event.params.owner.toHex())
  stats.totalCompleted = stats.totalCompleted.plus(BigInt.fromI32(1))
  stats.save()
}

export function handleTodoDeleted(event: TodoDeleted): void {
  let todo = Todo.load(event.params.id.toString())

  if (todo) {
    todo.deleted = true
    todo.save()
  }

  let stats = getOrCreateUserStats(event.params.owner.toHex())
  stats.totalDeleted = stats.totalDeleted.plus(BigInt.fromI32(1))
  stats.save()
}