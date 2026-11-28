import { HttpStudentApi } from "./client/StudentApi";
import { Dashboard } from "./dashboard";

const api = new HttpStudentApi(fetch);
const dashboard = new Dashboard(document, api);

void dashboard.start();
