// ======================================================
// 1. DANH SÁCH CÁC CON ĐƯỜNG TRONG NGÔI LÀNG
// ======================================================

// const dùng để khai báo một biến không được gán lại.
const roads = [
  // Có đường nối giữa Alice's House và Bob's House.
  "Alice's House-Bob's House",

  // Có đường nối giữa Alice's House và Cabin.
  "Alice's House-Cabin",

  // Có đường nối giữa Alice's House và Post Office.
  "Alice's House-Post Office",

  // Có đường nối giữa Bob's House và Town Hall.
  "Bob's House-Town Hall",

  // Có đường nối giữa Daria's House và Ernie's House.
  "Daria's House-Ernie's House",

  // Có đường nối giữa Daria's House và Town Hall.
  "Daria's House-Town Hall",

  // Có đường nối giữa Ernie's House và Grete's House.
  "Ernie's House-Grete's House",

  // Có đường nối giữa Grete's House và Farm.
  "Grete's House-Farm",

  // Có đường nối giữa Grete's House và Shop.
  "Grete's House-Shop",

  // Có đường nối giữa Marketplace và Farm.
  "Marketplace-Farm",

  // Có đường nối giữa Marketplace và Post Office.
  "Marketplace-Post Office",

  // Có đường nối giữa Marketplace và Shop.
  "Marketplace-Shop",

  // Có đường nối giữa Marketplace và Town Hall.
  "Marketplace-Town Hall",

  // Có đường nối giữa Shop và Town Hall.
  "Shop-Town Hall"
];


// ======================================================
// 2. HÀM CHUYỂN DANH SÁCH ĐƯỜNG THÀNH ĐỒ THỊ
// ======================================================

// edges là danh sách các con đường được truyền vào.
function buildGraph(edges) {
  // Tạo một object rỗng để lưu đồ thị.
  // Object.create(null) tạo object không kế thừa các thuộc tính mặc định.
  let graph = Object.create(null);

  // Hàm phụ dùng để thêm một đường đi từ "from" đến "to".
  function addEdge(from, to) {
    // Kiểm tra địa điểm "from" đã tồn tại trong graph chưa.
    if (from in graph) {
      // Nếu tồn tại rồi thì thêm "to" vào danh sách địa điểm có thể đi tới.
      graph[from].push(to);
    } else {
      // Nếu chưa tồn tại thì tạo một mảng mới chứa địa điểm "to".
      graph[from] = [to];
    }
  }

  // Duyệt qua toàn bộ các con đường trong mảng edges.
  for (let [from, to] of edges.map(road => road.split("-"))) {
    // Thêm đường đi từ from đến to.
    addEdge(from, to);

    // Thêm đường ngược lại từ to đến from.
    // Vì các con đường trong làng đi được theo hai chiều.
    addEdge(to, from);
  }

  // Trả về đồ thị sau khi xây dựng xong.
  return graph;
}


// Gọi hàm buildGraph và lưu kết quả vào roadGraph.
const roadGraph = buildGraph(roads);


// ======================================================
// 3. CLASS LƯU TRẠNG THÁI CỦA NGÔI LÀNG
// ======================================================

class VillageState {
  // constructor chạy khi tạo một VillageState mới.
  constructor(place, parcels) {
    // place là vị trí hiện tại của robot.
    this.place = place;

    // parcels là danh sách các kiện hàng chưa được giao.
    this.parcels = parcels;
  }

  // Phương thức move dùng để cho robot đi đến destination.
  move(destination) {
    // roadGraph[this.place] là danh sách những nơi nối trực tiếp
    // với vị trí hiện tại của robot.
    //
    // includes(destination) kiểm tra destination có nằm trong
    // danh sách đó hay không.
    if (!roadGraph[this.place].includes(destination)) {
      // Nếu không có đường đi trực tiếp thì robot không di chuyển.
      // Trả lại trạng thái hiện tại.
      return this;
    }

    // Tạo danh sách kiện hàng mới sau khi robot di chuyển.
    let parcels = this.parcels
      // map duyệt qua từng kiện hàng.
      .map(parcel => {
        // Nếu kiện hàng không ở cùng vị trí với robot...
        if (parcel.place != this.place) {
          // ...thì robot không thể mang kiện đó.
          // Giữ nguyên kiện hàng.
          return parcel;
        }

        // Nếu kiện hàng đang ở cùng vị trí với robot,
        // kiện hàng sẽ di chuyển theo robot.
        return {
          // Cập nhật vị trí kiện hàng thành nơi robot sắp đến.
          place: destination,

          // Địa chỉ cần giao của kiện hàng vẫn giữ nguyên.
          address: parcel.address
        };
      })

      // filter dùng để loại bỏ những kiện hàng đã giao xong.
      .filter(parcel => parcel.place != parcel.address);

    // Tạo và trả về trạng thái mới của ngôi làng.
    //
    // Robot ở destination.
    // parcels là danh sách kiện hàng còn lại.
    return new VillageState(destination, parcels);
  }
}


// ======================================================
// 4. HÀM CHẠY MÔ PHỎNG ROBOT
// ======================================================

// state: trạng thái hiện tại của ngôi làng.
// robot: hàm quyết định robot nên đi đâu.
// memory: bộ nhớ lưu tuyến đường còn lại.
function runRobot(state, robot, memory) {
  // Vòng lặp bắt đầu với turn = 0.
  //
  // Phần điều kiện ở giữa để trống nên đây là vòng lặp vô hạn.
  // turn++ làm số lượt tăng thêm 1 sau mỗi vòng.
  for (let turn = 0; ; turn++) {
    // Kiểm tra danh sách kiện hàng có rỗng hay không.
    if (state.parcels.length == 0) {
      // Nếu không còn kiện hàng thì robot đã hoàn thành.
      console.log(`Hoàn thành trong ${turn} lượt`);

      // Thoát khỏi vòng lặp.
      break;
    }

    // Gọi hàm robot.
    //
    // Robot nhận trạng thái và bộ nhớ hiện tại,
    // sau đó trả về hướng đi cùng bộ nhớ mới.
    let action = robot(state, memory);

    // Cho robot di chuyển theo hướng được chọn.
    state = state.move(action.direction);

    // Cập nhật bộ nhớ để dùng cho lượt tiếp theo.
    memory = action.memory;

    // In ra địa điểm robot vừa chọn để đi đến.
    console.log(`Robot đi đến: ${action.direction}`);
  }
}


// ======================================================
// 5. HÀM CHỌN NGẪU NHIÊN MỘT PHẦN TỬ
// ======================================================

function randomPick(array) {
  // Math.random() tạo số ngẫu nhiên từ 0 đến nhỏ hơn 1.
  //
  // Nhân với array.length để đưa số đó vào phạm vi
  // chỉ số của mảng.
  //
  // Math.floor làm tròn xuống thành số nguyên.
  let index = Math.floor(Math.random() * array.length);

  // Trả về phần tử ở vị trí index.
  return array[index];
}


// ======================================================
// 6. TẠO NHIỆM VỤ GIAO HÀNG NGẪU NHIÊN
// ======================================================

// Thêm một hàm random vào class VillageState.
//
// parcelCount = 5 nghĩa là mặc định tạo 5 kiện hàng.
VillageState.random = function (parcelCount = 5) {
  // Mảng dùng để chứa các kiện hàng được tạo.
  let parcels = [];

  // Object.keys lấy toàn bộ tên địa điểm trong roadGraph.
  let places = Object.keys(roadGraph);

  // Chạy vòng lặp parcelCount lần.
  for (let i = 0; i < parcelCount; i++) {
    // Chọn ngẫu nhiên địa chỉ cần giao.
    let address = randomPick(places);

    // Khai báo biến lưu vị trí hiện tại của kiện hàng.
    let place;

    // do...while luôn chạy ít nhất một lần.
    do {
      // Chọn ngẫu nhiên vị trí ban đầu của kiện hàng.
      place = randomPick(places);

      // Nếu place giống address thì chọn lại.
      // Không cho phép kiện hàng nằm sẵn ở đúng địa chỉ.
    } while (place == address);

    // Thêm kiện hàng mới vào mảng parcels.
    parcels.push({
      // Vị trí hiện tại của kiện hàng.
      place: place,

      // Địa chỉ cần giao kiện hàng.
      address: address
    });
  }

  // Tạo trạng thái ban đầu.
  //
  // Robot luôn bắt đầu tại Post Office.
  // parcels là danh sách các kiện hàng vừa tạo.
  return new VillageState("Post Office", parcels);
};


// ======================================================
// 7. HÀM TÌM ĐƯỜNG NGẮN NHẤT
// ======================================================

// graph: đồ thị đường đi.
// from: địa điểm bắt đầu.
// to: địa điểm cần đến.
function findRoute(graph, from, to) {
  // work là danh sách những địa điểm cần kiểm tra.
  let work = [
    {
      // at là địa điểm hiện đang xét.
      at: from,

      // route là tuyến đường đã đi để đến at.
      // Ban đầu robot chưa đi đâu nên route là mảng rỗng.
      route: []
    }
  ];

  // Duyệt từng phần tử trong mảng work.
  //
  // Khi vòng lặp chạy, các địa điểm mới vẫn có thể
  // được thêm vào work.
  for (let i = 0; i < work.length; i++) {
    // Lấy at và route từ phần tử work[i].
    let { at, route } = work[i];

    // Duyệt các địa điểm nối trực tiếp với at.
    for (let place of graph[at]) {
      // Nếu địa điểm đang xét chính là địa điểm cần đến...
      if (place == to) {
        // ...trả về tuyến đường hiện tại cộng thêm place.
        return route.concat(place);
      }

      // Kiểm tra địa điểm này đã từng được đưa vào work chưa.
      if (!work.some(item => item.at == place)) {
        // Nếu chưa được xét thì thêm vào cuối work.
        work.push({
          // Địa điểm mới cần xét.
          at: place,

          // Tuyến đường để đến địa điểm mới.
          route: route.concat(place)
        });
      }
    }
  }
}


// ======================================================
// 8. ROBOT ĐỊNH HƯỚNG THEO MỤC TIÊU
// ======================================================

// { place, parcels } lấy trực tiếp hai thuộc tính
// từ object VillageState.
//
// route là tuyến đường robot đang ghi nhớ.
function goalOrientedRobot({ place, parcels }, route) {
  // Chỉ tìm tuyến mới khi tuyến đường cũ đã đi hết.
  if (route.length == 0) {
    // Lấy kiện hàng đầu tiên trong danh sách.
    let parcel = parcels[0];

    // Nếu kiện hàng chưa ở cùng vị trí với robot...
    if (parcel.place != place) {
      // ...tìm đường từ vị trí robot đến nơi có kiện hàng.
      route = findRoute(
        roadGraph,
        place,
        parcel.place
      );
    } else {
      // Nếu robot đang ở cùng vị trí với kiện hàng,
      // robot đã có thể mang kiện hàng theo.
      //
      // Tìm đường đến địa chỉ cần giao.
      route = findRoute(
        roadGraph,
        place,
        parcel.address
      );
    }
  }

  // Trả về hành động của robot.
  return {
    // route[0] là bước đầu tiên robot cần đi.
    direction: route[0],

    // slice(1) lấy phần tuyến đường còn lại,
    // bỏ phần tử đầu tiên vì robot sắp đi bước đó.
    memory: route.slice(1)
  };
}


// ======================================================
// 9. TẠO TRẠNG THÁI VÀ CHẠY CHƯƠNG TRÌNH
// ======================================================

// Tạo ngẫu nhiên một nhiệm vụ có 5 kiện hàng.
let initialState = VillageState.random(5);

// Chạy mô phỏng robot.
runRobot(
  // Trạng thái ban đầu.
  initialState,

  // Hàm dùng để quyết định đường đi.
  goalOrientedRobot,

  // Bộ nhớ ban đầu là mảng rỗng.
  []
);