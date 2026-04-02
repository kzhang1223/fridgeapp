export type { UserFridge, Container };

type UserFridge = {
  fridgeid: number;
  userid: number;
};

type Container = {
  containerid: number;
  url: string;
  name: string;
  datelastcleaned: string;
  temperature: number;
  containertype: string;
};
