declare module 'sql.js' {
  export interface SqlJsDatabase {
    prepare(sql: string): any;
    run(sql: string): void;
    exec(sql: string): any[];
    export(): Uint8Array;
    close(): void;
  }

  export interface SqlJsStatic {
    Database: new (data?: Uint8Array) => SqlJsDatabase;
  }

  export default function initSqlJs(options?: { locateFile?: (file: string) => string }): Promise<SqlJsStatic>;
}
