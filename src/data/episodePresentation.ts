type Presentation = { title: string; teaser: string; intro: [string, string]; accent: string; art: string };

const presentations: Record<string, Presentation> = {
  ep1: { title: "새 메일이 도착했습니다", teaser: "평범한 오후, 뜻밖의 메일 한 통.", accent: "#78c9fd", art: "mail",
    intro: ["평범한 오후, 책상 앞에 앉자 메일 알림이 떴습니다.", "받은 편지함과 브라우저를 오가며 무슨 소식인지 살펴보세요."] },
  ep2: { title: "배송 중 문제가 발생했습니다", teaser: "기다리던 택배에서 문제가 생겼다.", accent: "#f2ba7b", art: "parcel",
    intro: ["기다리던 택배가 오늘쯤 도착할 예정입니다.", "휴대전화에 배송 상황을 확인해 달라는 문자가 도착했습니다."] },
  ep3: { title: "건강검진 결과가 나왔습니다", teaser: "검진 결과를 확인할 시간이 되었다.", accent: "#7ed4c3", art: "health",
    intro: ["건강검진을 받고 며칠이 지나 결과가 궁금해졌습니다.", "휴대전화에 결과를 확인할 수 있다는 안내가 도착했습니다."] },
  ep4: { title: "친구가 메시지를 보냈습니다", teaser: "친구에게서 온 갑작스러운 부탁.", accent: "#bca7fa", art: "chat",
    intro: ["평소 연락하던 친구에게서 새 메시지가 왔습니다.", "익숙한 프로필과 이어지는 대화 속에서 친구가 부탁한 일을 살펴보세요."] },
  ep5: { title: "급하게 걸려온 전화", teaser: "낯선 번호, 익숙한 목소리.", accent: "#eb9aa9", art: "call",
    intro: ["수업이 끝난 저녁, 저장되지 않은 번호에서 전화가 걸려옵니다.", "전화를 받거나 거절하고, 필요하다면 평소 쓰던 앱을 오가며 상황을 확인하세요."] },
  ep6: { title: "믿을 만한 사람의 추천", teaser: "SNS에서 발견한 새로운 기회.", accent: "#91d4e1", art: "feed",
    intro: ["하루를 마치고 평소처럼 SNS를 둘러봅니다.", "피드 사이에서 익숙한 경제 전문가가 등장하는 짧은 영상이 눈에 띕니다."] },
};

export function getEpisodePresentation(id: string): Presentation | undefined {
  return presentations[id];
}
