import { newMockEvent } from "matchstick-as"
import { ethereum, BigInt, Address } from "@graphprotocol/graph-ts"
import {
  TodoCompleted,
  TodoCreated,
  TodoDeleted
} from "../generated/ToDoContract/ToDoContract"

export function createTodoCompletedEvent(
  id: BigInt,
  owner: Address
): TodoCompleted {
  let todoCompletedEvent = changetype<TodoCompleted>(newMockEvent())

  todoCompletedEvent.parameters = new Array()

  todoCompletedEvent.parameters.push(
    new ethereum.EventParam("id", ethereum.Value.fromUnsignedBigInt(id))
  )
  todoCompletedEvent.parameters.push(
    new ethereum.EventParam("owner", ethereum.Value.fromAddress(owner))
  )

  return todoCompletedEvent
}

export function createTodoCreatedEvent(
  id: BigInt,
  owner: Address,
  text: string,
  createdAt: BigInt
): TodoCreated {
  let todoCreatedEvent = changetype<TodoCreated>(newMockEvent())

  todoCreatedEvent.parameters = new Array()

  todoCreatedEvent.parameters.push(
    new ethereum.EventParam("id", ethereum.Value.fromUnsignedBigInt(id))
  )
  todoCreatedEvent.parameters.push(
    new ethereum.EventParam("owner", ethereum.Value.fromAddress(owner))
  )
  todoCreatedEvent.parameters.push(
    new ethereum.EventParam("text", ethereum.Value.fromString(text))
  )
  todoCreatedEvent.parameters.push(
    new ethereum.EventParam(
      "createdAt",
      ethereum.Value.fromUnsignedBigInt(createdAt)
    )
  )

  return todoCreatedEvent
}

export function createTodoDeletedEvent(
  id: BigInt,
  owner: Address
): TodoDeleted {
  let todoDeletedEvent = changetype<TodoDeleted>(newMockEvent())

  todoDeletedEvent.parameters = new Array()

  todoDeletedEvent.parameters.push(
    new ethereum.EventParam("id", ethereum.Value.fromUnsignedBigInt(id))
  )
  todoDeletedEvent.parameters.push(
    new ethereum.EventParam("owner", ethereum.Value.fromAddress(owner))
  )

  return todoDeletedEvent
}
