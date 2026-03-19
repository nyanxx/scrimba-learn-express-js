type Config = {
    port: number,
    env: "development" | "testing" | "staging" | "production",
    isEnvDev: boolean
}

const env = "development"

const config: Config = {
    port: 3000,
    env,
    isEnvDev: (env === "development"),
}

export default config