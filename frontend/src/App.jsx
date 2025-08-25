import { useEffect, useState } from "react";
import { io } from "socket.io-client";

// for Vite hot reload issue (development mode)
const socket =
  globalThis.socket ||
  // io("ws://localhost:3000", {
  //   autoConnect: false,
  //   path: "/online",
  // });
  io("http://localhost:3000", {
    autoConnect: false,
  });
if (!globalThis.socket) globalThis.socket = socket;

function App() {
  const [rooms, setRooms] = useState([]);
  const [isInRoom, setIsInRoom] = useState(false);
  const [hasBegun, setHasBegun] = useState(false);
  const [users, setUsers] = useState();
  const [results, setResults] = useState(null);

  useEffect(() => {
    socket.connect();

    socket.on("hello", (arg) => {
      console.log(arg);
    });

    socket.on("roomsList", (roomsList) => {
      setRooms(roomsList);
    });

    socket.on("isInRoom", (isUserInRoom) => {
      setIsInRoom(isUserInRoom);
    });

    socket.on("beginGame", (isRoomFull) => {
      setHasBegun(isRoomFull);
    });

    socket.on("getPlayers", (players) => {
      setUsers(players);
    });

    socket.on("gameOver", (state) => {
      setResults(state);
    });

    return () => {
      socket.off("hello");
      socket.off("roomsList");
      socket.off("isInRoom");
      socket.off("beginGame");
      socket.off("getPlayers");
      socket.off("gameOver");
    };
  }, []);

  const authenticate = async () => {
    socket.disconnect();
    await fetch("http://localhost:3000/auth");
    socket.connect();
  };

  return (
    <>
      {!results && !hasBegun && (
        <>
          <button onClick={() => socket.emit("leaf")}>Leaf</button>
          <button onClick={authenticate}>Authenticate</button>
          <h1>Hello World!</h1>
          <button onClick={() => socket.emit("hello", "Hello doode")}>
            Say hi
          </button>
          <button onClick={() => socket.emit("joinRoom")}>Create Room</button>
          {rooms.length > 0 && (
            <ul>
              {rooms.map((room) => (
                <button
                  key={room.roomId}
                  onClick={() => socket.emit("joinRoomById", room.roomId)}
                >
                  {room.roomId}
                </button>
              ))}
            </ul>
          )}
          {isInRoom && (
            <button onClick={() => socket.emit("leaveRoom")}>Leave</button>
          )}
        </>
      )}
      {!results && hasBegun && (
        <>
          <h1>
            <span style={{ color: "blueviolet" }}>User{users[0].userId}</span>
            <button>{users[0].score}</button>
            <button>{users[1].score}</button>
            <span style={{ color: "orangered" }}>User{users[1].userId}</span>
          </h1>
          <button onClick={() => socket.emit("playGesture", "rock")}>
            Rock
          </button>
          <button onClick={() => socket.emit("playGesture", "paper")}>
            Paper
          </button>
          <button onClick={() => socket.emit("playGesture", "scissors")}>
            Scissors
          </button>
        </>
      )}
      {results && <h1>{results}</h1>}
    </>
  );
}

export default App;
