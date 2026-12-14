export function selectShow(showList) {
  const select = document.getElementById("show-selector");

  showList.forEach((show) => {
    const option = document.createElement("option");

    option.textContent = `${show.name}`;
    option.value = show.id;
    select.appendChild(option);
  });
  //   select.addEventListener("change", () => {
  //     const selectedValue = select.value;

  //     if (selectedValue === "all") {
  //       makePageForEpisodes(showList);
  //     } else {
  //       const filteredEpisodes = showList.filter((show) => {
  //         return String(show.id) === selectedValue;
  //       });
  //       makePageForEpisodes(filteredEpisodes);
  //     }
  //   });
}
