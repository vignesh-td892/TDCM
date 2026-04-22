declare module 'd3-org-chart' {
  export class OrgChart<T> {
    container(value: HTMLElement | string): this;
    data(value: T[]): this;
    nodeWidth(value: number | (() => number)): this;
    nodeHeight(value: number | (() => number)): this;
    childrenMargin(value: number | (() => number)): this;
    compact(value: boolean): this;
    nodeContent(value: (d: any) => string): this;
    render(): this;
  }
}
