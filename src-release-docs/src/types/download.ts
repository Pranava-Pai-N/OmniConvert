export type SystemType = "Windows" | "macOS" | "Linux"


export interface Download {
    system: SystemType,
    requirement: string,
    files: Files[]
}

export interface Files {
    label: string,
    url: string
}