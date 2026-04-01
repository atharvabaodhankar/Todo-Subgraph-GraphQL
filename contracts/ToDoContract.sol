// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract TodoContract {

    struct Todo {
        uint256 id;
        address owner;
        string text;
        bool completed;
        uint256 createdAt;
    }

    uint256 public todoCount;
    mapping(uint256 => Todo) public todos;

    // The Graph listens to these events
    event TodoCreated(
        uint256 indexed id,
        address indexed owner,
        string text,
        uint256 createdAt
    );

    event TodoCompleted(
        uint256 indexed id,
        address indexed owner
    );

    event TodoDeleted(
        uint256 indexed id,
        address indexed owner
    );

    function createTodo(string memory _text) public {
        todoCount++;

        todos[todoCount] = Todo({
            id: todoCount,
            owner: msg.sender,
            text: _text,
            completed: false,
            createdAt: block.timestamp
        });

        emit TodoCreated(todoCount, msg.sender, _text, block.timestamp);
    }

    function completeTodo(uint256 _id) public {
        require(_id > 0 && _id <= todoCount, "Todo does not exist");
        require(todos[_id].owner == msg.sender, "Not your todo");
        require(!todos[_id].completed, "Already completed");

        todos[_id].completed = true;

        emit TodoCompleted(_id, msg.sender);
    }

    function deleteTodo(uint256 _id) public {
        require(_id > 0 && _id <= todoCount, "Todo does not exist");
        require(todos[_id].owner == msg.sender, "Not your todo");

        emit TodoDeleted(_id, msg.sender);

        delete todos[_id];
    }

    function getTodo(uint256 _id) public view returns (Todo memory) {
        return todos[_id];
    }
}