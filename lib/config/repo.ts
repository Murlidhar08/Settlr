/**
 * Repository level configs
 */
export const DEFAULT_REPO = "Murlidhar08/next-auth-template";
export const BRANCH = "main";

export const APP = {
    NAME: "App Name",
    DESCRIPTION: "This is the application description",

    // Captcha
    HIDE_CAPTCHA: true,

    // Docker
    DOCKER_USERNAME: "chavda2772",
    DOCKER_REPO: "next-template",
}

export const DEFAULT_CONFIG = {
    // Sidebar for mobile devices
    SLIDE_NAV: true,
    BOTTOM_NAV: false,

    // Contact details
    SUPPORT_EMAIL: "support@murlidharproperty.in",
}

/**
# NOTES:

# ==========
# Update docker release path in below file
# /resources/scripts/docker-release.sh at line 18
# Update below line to your docker hub image
# IMAGE="chavda2772/next-template"
*/