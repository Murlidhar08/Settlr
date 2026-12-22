/**
 * Repository level configs
 */
export const DEFAULT_REPO = "Murlidhar08/settlr";
export const BRANCH = "main";

export const APP = {
    NAME: "Settlr",
    DESCRIPTION: "Settlr for managing personal finance",

    // Captcha
    HIDE_CAPTCHA: true,

    // Docker
    DOCKER_USERNAME: "chavda2772",
    DOCKER_REPO: "settlr",
}

// Sidebar for mobile devices
export const DEFAULT_CONFIG = {
    // Sidebar for mobile devices
    SLIDE_NAV: false,
    BOTTOM_NAV: true,

    // Contact details
    SUPPORT_EMAIL: "support@murlidharproperty.in"
}

/**
# NOTES:

# ==========
# Update docker release path in below file
# /resources/scripts/docker-release.sh at line 18
# Update below line to your docker hub image
# IMAGE="chavda2772/next-template"
*/